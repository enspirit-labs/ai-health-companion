import { sampleRegionBrightness, type PixelBuffer } from '@/lib/cv/pixel-analysis';

/** A point in normalized image coordinates (0–1), as MediaPipe returns landmarks. */
export interface NormalizedPoint {
  x: number;
  y: number;
}

export interface FaceRegionPolygons {
  forehead: NormalizedPoint[];
  leftCheek: NormalizedPoint[];
  rightCheek: NormalizedPoint[];
}

/**
 * Face-mesh landmark indices outlining each region, in polygon order
 * Forehead and cheeks: well perfused, thin skin, and less moved
 * by talking than the mouth or jaw. Starting points to refine in the
 * on-device spike, not tuned values.
 */
export const FACE_REGION_LANDMARKS = {
  forehead: [67, 109, 10, 338, 297, 299, 337, 151, 108, 69],
  leftCheek: [117, 118, 101, 36, 205, 187, 123, 116],
  rightCheek: [346, 347, 330, 266, 425, 411, 352, 345],
} as const;

/**
 * The three region polygons from a face mesh, or null if any landmark is
 * missing. Each region is the convex hull of its landmarks, so the order of
 * the indices can never produce a self-crossing polygon that silently drops
 * pixels; forehead and cheek patches are close to convex anyway.
 */
export function faceRegionPolygons(landmarks: readonly NormalizedPoint[]): FaceRegionPolygons | null {
  const pick = (indices: readonly number[]) => indices.map((i) => landmarks[i]);
  const forehead = pick(FACE_REGION_LANDMARKS.forehead);
  const leftCheek = pick(FACE_REGION_LANDMARKS.leftCheek);
  const rightCheek = pick(FACE_REGION_LANDMARKS.rightCheek);
  if ([...forehead, ...leftCheek, ...rightCheek].some((p) => !p)) return null;
  return { forehead: convexHull(forehead), leftCheek: convexHull(leftCheek), rightCheek: convexHull(rightCheek) };
}

/** Andrew's monotone chain; returns the hull in counter-clockwise order. */
function convexHull(points: readonly NormalizedPoint[]): NormalizedPoint[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (sorted.length < 3) return sorted;
  const cross = (o: NormalizedPoint, a: NormalizedPoint, b: NormalizedPoint) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (pts: NormalizedPoint[]) => {
    const out: NormalizedPoint[] = [];
    for (const p of pts) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}

/**
 * Skin test in YCbCr (Chai & Ngan, 1999). Chrominance only, so it holds across
 * light and dark skin and different brightness; it rejects hair, eyebrows and
 * most backgrounds. Very dark pixels are excluded because their colour is noise.
 */
export function isSkinPixel(r: number, g: number, b: number): boolean {
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  if (y < 25) return false;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173;
}

export interface RegionMean {
  r: number;
  g: number;
  b: number;
  /** Skin pixels averaged. */
  count: number;
  /** Fraction of the region's pixels that were skin. */
  skinFraction: number;
}

export interface SkinRegionSample {
  forehead: RegionMean | null;
  leftCheek: RegionMean | null;
  rightCheek: RegionMean | null;
  /** True when too little of the forehead is skin (hair, a cap, glare); the cheeks are used alone. */
  foreheadCovered: boolean;
  /** Pixel-weighted mean of the usable regions, or null if none showed skin. */
  combined: { r: number; g: number; b: number } | null;
}

/** Below this skin fraction a region is treated as covered. */
const MIN_SKIN_FRACTION = 0.5;

/**
 * Averages skin-coloured pixels inside each region of a (downscaled) frame.
 * Only these three colour means per frame are kept — the frame itself is
 * dropped by the caller straight after, and never leaves the device.
 */
export function sampleSkinRegions(buffer: PixelBuffer, polygons: FaceRegionPolygons): SkinRegionSample {
  const forehead = regionMean(buffer, polygons.forehead);
  const leftCheek = regionMean(buffer, polygons.leftCheek);
  const rightCheek = regionMean(buffer, polygons.rightCheek);
  const foreheadCovered = !forehead || forehead.skinFraction < MIN_SKIN_FRACTION;

  const usable = [foreheadCovered ? null : forehead, leftCheek, rightCheek].filter(
    (m): m is RegionMean => m !== null && m.skinFraction >= MIN_SKIN_FRACTION,
  );
  const total = usable.reduce((s, m) => s + m.count, 0);
  const combined =
    total === 0
      ? null
      : {
          r: usable.reduce((s, m) => s + m.r * m.count, 0) / total,
          g: usable.reduce((s, m) => s + m.g * m.count, 0) / total,
          b: usable.reduce((s, m) => s + m.b * m.count, 0) / total,
        };

  return { forehead, leftCheek, rightCheek, foreheadCovered, combined };
}

function regionMean(buffer: PixelBuffer, polygon: NormalizedPoint[]): RegionMean | null {
  const { width, height, data } = buffer;
  const xs = polygon.map((p) => p.x * width);
  const ys = polygon.map((p) => p.y * height);
  const x0 = Math.max(0, Math.floor(Math.min(...xs)));
  const x1 = Math.min(width - 1, Math.ceil(Math.max(...xs)));
  const y0 = Math.max(0, Math.floor(Math.min(...ys)));
  const y1 = Math.min(height - 1, Math.ceil(Math.max(...ys)));
  let r = 0;
  let g = 0;
  let b = 0;
  let skin = 0;
  let inside = 0;
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (!pointInPolygon(x + 0.5, y + 0.5, xs, ys)) continue;
      inside += 1;
      const i = (y * width + x) * 4;
      const pr = data[i];
      const pg = data[i + 1];
      const pb = data[i + 2];
      if (!isSkinPixel(pr, pg, pb)) continue;
      r += pr;
      g += pg;
      b += pb;
      skin += 1;
    }
  }
  if (inside === 0) return null;
  if (skin === 0) return { r: 0, g: 0, b: 0, count: 0, skinFraction: 0 };
  return { r: r / skin, g: g / skin, b: b / skin, count: skin, skinFraction: skin / inside };
}

/** Even-odd ray casting. */
function pointInPolygon(px: number, py: number, xs: number[], ys: number[]): boolean {
  let inside = false;
  for (let i = 0, j = xs.length - 1; i < xs.length; j = i, i += 1) {
    const xi = xs[i];
    const yi = ys[i];
    const xj = xs[j];
    const yj = ys[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * Face luma (0–255) below which the skin colour is mostly sensor noise, and
 * above which it starts to clip. Starting values to confirm in the device
 * accuracy test. The floor is deliberately low: darker skin in ordinary room
 * light must never read as "too dark".
 */
export const FACE_LIGHTING_LIMITS = { minLuma: 40, maxLuma: 225 } as const;

/**
 * Lighting check for the Vitals Scan, judged on the face only.
 * The first release judged the whole frame, so a lit face in a dim room
 * failed every scan. Uses the bounding box of the three skin regions; a
 * dark background or a bright window behind the user does not count.
 */
export function evaluateFaceLighting(buffer: PixelBuffer, polygons: FaceRegionPolygons): 'too_dark' | 'too_bright' | null {
  const points = [...polygons.forehead, ...polygons.leftCheek, ...polygons.rightCheek];
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const xs = points.map((p) => clamp(p.x));
  const ys = points.map((p) => clamp(p.y));
  const luma = sampleRegionBrightness(buffer, Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys));
  if (luma < FACE_LIGHTING_LIMITS.minLuma) return 'too_dark';
  if (luma > FACE_LIGHTING_LIMITS.maxLuma) return 'too_bright';
  return null;
}
