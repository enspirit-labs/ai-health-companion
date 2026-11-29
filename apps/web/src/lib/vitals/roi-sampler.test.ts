import type { PixelBuffer } from '@/lib/cv/pixel-analysis';
import { evaluateFaceLighting, FACE_REGION_LANDMARKS, faceRegionPolygons, isSkinPixel, sampleSkinRegions } from './roi-sampler';

type Rgb = [number, number, number];

function buildBuffer(width: number, height: number, paint: (x: number, y: number) => Rgb): PixelBuffer {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = paint(x, y);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return { data, width, height };
}

const square = (x0: number, y0: number, x1: number, y1: number) => [
  { x: x0, y: y0 },
  { x: x1, y: y0 },
  { x: x1, y: y1 },
  { x: x0, y: y1 },
];

const POLYGONS = {
  forehead: square(0.3, 0.1, 0.7, 0.3),
  leftCheek: square(0.15, 0.5, 0.35, 0.7),
  rightCheek: square(0.65, 0.5, 0.85, 0.7),
};

const LIGHT_SKIN: Rgb = [190, 140, 110];
const DARK_SKIN: Rgb = [100, 65, 45];
const HAIR: Rgb = [20, 18, 16];
const BACKGROUND: Rgb = [40, 90, 200];

const inside = (x: number, y: number, poly: { x: number; y: number }[]) =>
  x >= poly[0].x && x <= poly[1].x && y >= poly[0].y && y <= poly[2].y;

describe('isSkinPixel', () => {
  it.each([
    ['light skin', LIGHT_SKIN, true],
    ['dark skin', DARK_SKIN, true],
    ['black hair', HAIR, false],
    ['a blue background', BACKGROUND, false],
  ])('classifies %s', (_label, [r, g, b], expected) => {
    expect(isSkinPixel(r, g, b)).toBe(expected);
  });
});

describe('sampleSkinRegions', () => {
  it('averages skin colour inside the forehead and cheeks, ignoring the background', () => {
    const buffer = buildBuffer(100, 100, (x, y) => {
      const nx = x / 100;
      const ny = y / 100;
      return Object.values(POLYGONS).some((p) => inside(nx, ny, p)) ? LIGHT_SKIN : BACKGROUND;
    });

    const sample = sampleSkinRegions(buffer, POLYGONS);

    expect(sample.foreheadCovered).toBe(false);
    expect(sample.combined?.r).toBeCloseTo(LIGHT_SKIN[0], 0);
    expect(sample.combined?.g).toBeCloseTo(LIGHT_SKIN[1], 0);
    expect(sample.combined?.b).toBeCloseTo(LIGHT_SKIN[2], 0);
  });

  it('works the same for darker skin', () => {
    const buffer = buildBuffer(100, 100, () => DARK_SKIN);

    const sample = sampleSkinRegions(buffer, POLYGONS);

    expect(sample.combined?.g).toBeCloseTo(DARK_SKIN[1], 0);
    expect(sample.foreheadCovered).toBe(false);
  });

  it('falls back to the cheeks when hair covers the forehead', () => {
    const buffer = buildBuffer(100, 100, (x, y) => (inside(x / 100, y / 100, POLYGONS.forehead) ? HAIR : DARK_SKIN));

    const sample = sampleSkinRegions(buffer, POLYGONS);

    expect(sample.foreheadCovered).toBe(true);
    expect(sample.combined?.r).toBeCloseTo(DARK_SKIN[0], 0);
  });

  it('returns no combined sample when no region shows skin', () => {
    const buffer = buildBuffer(100, 100, () => BACKGROUND);

    expect(sampleSkinRegions(buffer, POLYGONS).combined).toBeNull();
  });
});

describe('faceRegionPolygons', () => {
  it('builds each region only from the face-mesh landmarks it names', () => {
    const landmarks = Array.from({ length: 478 }, (_, i) => ({ x: (i % 37) / 37, y: (i % 23) / 23 }));

    const polygons = faceRegionPolygons(landmarks);

    for (const key of ['forehead', 'leftCheek', 'rightCheek'] as const) {
      const named = FACE_REGION_LANDMARKS[key].map((i) => landmarks[i]);
      expect(polygons?.[key].length).toBeGreaterThanOrEqual(3);
      for (const point of polygons?.[key] ?? []) expect(named).toContainEqual(point);
    }
  });

  it('outlines each region by its convex hull, so landmark order cannot make it cross itself', () => {
    const landmarks = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
    // Corners listed out of contour order (a bow-tie if joined as given), plus an interior point.
    const order = [[0.3, 0.1], [0.7, 0.3], [0.7, 0.1], [0.3, 0.3], [0.5, 0.2]];
    FACE_REGION_LANDMARKS.forehead.forEach((idx, k) => {
      const [x, y] = order[k % order.length];
      landmarks[idx] = { x, y };
    });
    FACE_REGION_LANDMARKS.leftCheek.forEach((idx, k) => {
      landmarks[idx] = { x: 0.15 + 0.2 * (k % 2), y: 0.5 + 0.2 * Math.floor((k % 4) / 2) };
    });
    FACE_REGION_LANDMARKS.rightCheek.forEach((idx, k) => {
      landmarks[idx] = { x: 0.65 + 0.2 * (k % 2), y: 0.5 + 0.2 * Math.floor((k % 4) / 2) };
    });
    const buffer = buildBuffer(100, 100, () => LIGHT_SKIN);

    const sample = sampleSkinRegions(buffer, faceRegionPolygons(landmarks)!);

    expect(sample.forehead?.count).toBeGreaterThan(0.8 * 40 * 20);
    expect(sample.leftCheek?.count).toBeGreaterThan(0.8 * 20 * 20);
  });

  it('returns null when the mesh is incomplete', () => {
    expect(faceRegionPolygons([{ x: 0.5, y: 0.5 }])).toBeNull();
  });
});

describe('evaluateFaceLighting', () => {
  const faceOn = (skin: Rgb, background: Rgb) =>
    buildBuffer(100, 100, (x, y) => (x >= 15 && x <= 85 && y >= 10 && y <= 70 ? skin : background));

  it('passes a well-lit face', () => {
    expect(evaluateFaceLighting(faceOn(LIGHT_SKIN, BACKGROUND), POLYGONS)).toBeNull();
  });

  it('passes darker skin in ordinary light, so skin tone is never read as bad lighting', () => {
    expect(evaluateFaceLighting(faceOn(DARK_SKIN, BACKGROUND), POLYGONS)).toBeNull();
  });

  it('judges the face, not the room: a lit face in a dark room passes', () => {
    expect(evaluateFaceLighting(faceOn(LIGHT_SKIN, [5, 5, 5]), POLYGONS)).toBeNull();
  });

  it('flags a face too dark to read', () => {
    expect(evaluateFaceLighting(faceOn([40, 28, 20], [5, 5, 5]), POLYGONS)).toBe('too_dark');
  });

  it('flags a washed-out face', () => {
    expect(evaluateFaceLighting(faceOn([250, 245, 240], BACKGROUND), POLYGONS)).toBe('too_bright');
  });
});
