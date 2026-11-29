import { act, renderHook, waitFor } from '@testing-library/react';
import { VitalsResultSchema } from '@aidoctor/shared';

import { getFaceLandmarker } from '@/lib/cv/face-landmarker-loader';
import { FACE_REGION_LANDMARKS } from './roi-sampler';
import { useRppgCapture, VITALS_SCAN_DURATION_MS, VITALS_WARMUP_MS } from './use-rppg-capture';

jest.mock('@/lib/cv/face-landmarker-loader', () => ({ getFaceLandmarker: jest.fn() }));

// A face mesh whose three regions are simple polygons (points around a circle), so every frame samples skin.
function fakeFace() {
  const face = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  const place = (indices: readonly number[], x0: number, y0: number) =>
    indices.forEach((idx, k) => {
      const angle = (2 * Math.PI * k) / indices.length;
      face[idx] = { x: x0 + 0.1 + 0.1 * Math.cos(angle), y: y0 + 0.1 + 0.1 * Math.sin(angle), z: 0 };
    });
  place(FACE_REGION_LANDMARKS.forehead, 0.4, 0.1);
  place(FACE_REGION_LANDMARKS.leftCheek, 0.15, 0.5);
  place(FACE_REGION_LANDMARKS.rightCheek, 0.65, 0.5);
  return face;
}

/** Synthetic frame settings, changed per test. */
const scene = { nowMs: 0, bpm: 0, darkBackground: false, faceFrom: 0, faceGapFromMs: -1, faceGapMs: 0 };

/** Which pixels are background when the dark-room scene is on, cached per frame size. */
const backgroundMasks = new Map<string, Uint8Array>();
function backgroundMask(width: number, height: number) {
  const key = `${width}x${height}`;
  let mask = backgroundMasks.get(key);
  if (!mask) {
    mask = new Uint8Array(width * height);
    // The fake face's regions sit inside the middle of the frame; the rest is background.
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        mask[y * width + x] = x < width * 0.22 || y < height * 0.18 || y > height * 0.82 ? 1 : 0;
      }
    }
    backgroundMasks.set(key, mask);
  }
  return mask;
}

const rgba = (r: number, g: number, b: number) => new Uint32Array(new Uint8ClampedArray([r, g, b, 255]).buffer)[0];

/** Skin-coloured frame; with bpm set, the skin colour pulses like a real pulse (strongest in green). */
function skinImage(width: number, height: number) {
  const data = new Uint8ClampedArray(width * height * 4);
  const pixels = new Uint32Array(data.buffer);
  const p = scene.bpm ? Math.cos((2 * Math.PI * scene.bpm * scene.nowMs) / 60_000) : 0;
  pixels.fill(rgba(150 + 2 * p, 100 + 3 * p, 75 + 1.5 * p));
  if (scene.darkBackground) {
    const mask = backgroundMask(width, height);
    const dark = rgba(5, 5, 5);
    for (let i = 0; i < mask.length; i += 1) if (mask[i]) pixels[i] = dark;
  }
  return { data, width, height };
}

function faceVisible(t: number) {
  if (t < scene.faceFrom) return false;
  return !(scene.faceGapFromMs >= 0 && t >= scene.faceGapFromMs && t < scene.faceGapFromMs + scene.faceGapMs);
}

// Each full-scan test simulates 60+ seconds of frames; allow for a busy machine.
jest.setTimeout(20_000);

describe('useRppgCapture', () => {
  let callbacks: ((now: number, meta: { mediaTime: number }) => void)[];
  let video: HTMLVideoElement & { requestVideoFrameCallback: jest.Mock; cancelVideoFrameCallback: jest.Mock };
  const fetchSpy = jest.fn();

  beforeEach(() => {
    callbacks = [];
    Object.assign(scene, { nowMs: 0, bpm: 0, darkBackground: false, faceFrom: 0, faceGapFromMs: -1, faceGapMs: 0 });
    (getFaceLandmarker as jest.Mock).mockResolvedValue({
      detectForVideo: jest.fn(() => ({ faceLandmarks: faceVisible(scene.nowMs) ? [fakeFace()] : [] })),
    });
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () =>
        ({
          drawImage: jest.fn(),
          getImageData: (_x: number, _y: number, w: number, h: number) => skinImage(w, h),
        }) as unknown as CanvasRenderingContext2D,
    );
    global.fetch = fetchSpy;
    video = Object.assign(document.createElement('video'), {
      requestVideoFrameCallback: jest.fn((cb) => {
        callbacks.push(cb);
        return callbacks.length;
      }),
      cancelVideoFrameCallback: jest.fn(),
    });
    Object.defineProperty(video, 'videoWidth', { value: 640 });
    Object.defineProperty(video, 'videoHeight', { value: 480 });
  });

  afterEach(() => jest.restoreAllMocks());

  /** Delivers frames at ~30 fps until the hook stops asking for more. */
  function deliverFrames(fps = 30, untilMs = Infinity, onFrame?: () => void) {
    let t = scene.nowMs;
    while (callbacks.length > 0 && t < untilMs) {
      const cb = callbacks.shift()!;
      scene.nowMs = t;
      act(() => cb(t, { mediaTime: t / 1000 }));
      onFrame?.();
      t += 1000 / fps;
    }
    scene.nowMs = t;
  }

  const CONTEXT = { recentActivity: false, recentCaffeine: false, ageBand: null };

  it('finishes after the scan duration with a schema-valid result and never touches the network', async () => {
    const { result } = renderHook(() => useRppgCapture());

    await act(() => result.current.start(video, { recentActivity: false, recentCaffeine: false, ageBand: '30-39' }));
    deliverFrames();

    await waitFor(() => expect(result.current.status).toBe('done'));
    expect(result.current.progress).toBe(1);
    expect(result.current.faceFound).toBe(true);
    expect(VitalsResultSchema.safeParse(result.current.outcome?.result).success).toBe(true);
    expect(result.current.outcome?.result.measurement.durationSec).toBeGreaterThanOrEqual(VITALS_SCAN_DURATION_MS / 1000 - 1);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('shows no camera measure when the skin colour never changes (no pulse)', async () => {
    const { result } = renderHook(() => useRppgCapture());

    await act(() => result.current.start(video, { recentActivity: false, recentCaffeine: false, ageBand: null }));
    deliverFrames();

    await waitFor(() => expect(result.current.status).toBe('done'));
    expect(result.current.outcome?.result.vitals.heartRateBpm).toBeNull();
  });

  it('waits for a steady face before starting the clock, so a slow start never eats into the scan', async () => {
    scene.faceFrom = 3_000;
    const { result } = renderHook(() => useRppgCapture());
    await act(() => result.current.start(video, CONTEXT));

    deliverFrames(30, 3_000 + VITALS_WARMUP_MS - 100);
    expect(result.current.status).toBe('positioning');
    expect(result.current.progress).toBe(0);

    deliverFrames();
    await waitFor(() => expect(result.current.status).toBe('done'));
    expect(result.current.outcome?.result.measurement.durationSec).toBeGreaterThanOrEqual(VITALS_SCAN_DURATION_MS / 1000 - 1);
    expect(result.current.outcome?.issues).not.toContain('face_lost');
  });

  it('shows a live heart rate within the first 10 seconds and the final reading at the end', async () => {
    scene.bpm = 78;
    const { result } = renderHook(() => useRppgCapture());
    await act(() => result.current.start(video, CONTEXT));

    deliverFrames(30, VITALS_WARMUP_MS + 10_000);
    expect(result.current.status).toBe('scanning');
    expect(Math.abs((result.current.live.heartRateBpm ?? 0) - 78)).toBeLessThanOrEqual(4);
    expect(result.current.live.breathingRateBrpm).toBeNull();

    deliverFrames();
    await waitFor(() => expect(result.current.status).toBe('done'));
    expect(Math.abs((result.current.outcome?.result.vitals.heartRateBpm?.value ?? 0) - 78)).toBeLessThanOrEqual(3);
  });

  it('judges lighting on the face, so a lit face in a dark room passes', async () => {
    scene.bpm = 72;
    scene.darkBackground = true;
    const { result } = renderHook(() => useRppgCapture());
    await act(() => result.current.start(video, CONTEXT));

    deliverFrames();
    await waitFor(() => expect(result.current.status).toBe('done'));
    expect(result.current.outcome?.result.quality.lighting).toBe('OK');
    expect(result.current.outcome?.issues).toEqual([]);
  });

  it('says the face was lost when it leaves the frame mid-scan', async () => {
    scene.bpm = 72;
    scene.faceGapFromMs = 20_000;
    scene.faceGapMs = 10_000;
    const { result } = renderHook(() => useRppgCapture());
    await act(() => result.current.start(video, CONTEXT));

    let sawNoFace = false;
    deliverFrames(30, Infinity, () => {
      if (result.current.status === 'scanning' && !result.current.faceFound) sawNoFace = true;
    });
    await waitFor(() => expect(result.current.status).toBe('done'));
    expect(sawNoFace).toBe(true);
    expect(result.current.outcome?.issues[0]).toBe('face_lost');
  });

  it('reports an error state when face tracking cannot load', async () => {
    (getFaceLandmarker as jest.Mock).mockRejectedValue(new Error('no wasm'));
    const { result } = renderHook(() => useRppgCapture());

    await act(() => result.current.start(video, { recentActivity: false, recentCaffeine: false, ageBand: null }));

    expect(result.current.status).toBe('error');
    expect(result.current.error).toBe('face-tracking-unavailable');
  });

  it('stops asking for frames when cancelled', async () => {
    const { result } = renderHook(() => useRppgCapture());

    await act(() => result.current.start(video, { recentActivity: false, recentCaffeine: false, ageBand: null }));
    act(() => result.current.cancel());

    expect(video.cancelVideoFrameCallback).toHaveBeenCalled();
    expect(result.current.status).toBe('idle');
  });
});
