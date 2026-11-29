import { VitalsResultSchema } from '@aidoctor/shared';
import { computeLiveReadings, computeVitals, withDeviceReadings, type RgbSample } from './compute-vitals';

// Synthetic signals only; seeded so every run is identical.
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number) {
  return Math.sqrt(-2 * Math.log(Math.max(rand(), 1e-12))) * Math.cos(2 * Math.PI * rand());
}

/** Camera-like samples: ~30 fps with dropped frames and jitter, a pulse that is strongest in green, and breathing in the baseline. */
function samples(opts: {
  seconds: number;
  bpm?: number;
  breathsPerMin?: number;
  dropRate?: number;
  pulse?: boolean;
  seed?: number;
  gapAtMs?: number;
  gapMs?: number;
}): RgbSample[] {
  const rand = seeded(opts.seed ?? 1);
  const out: RgbSample[] = [];
  const n = Math.floor(opts.seconds * 30);
  for (let i = 0; i < n; i++) {
    if (i > 0 && i < n - 1 && rand() < (opts.dropRate ?? 0.1)) continue;
    const tMs = (i * 1000) / 30 + (rand() * 2 - 1) * 4;
    if (opts.gapAtMs !== undefined && tMs > opts.gapAtMs && tMs < opts.gapAtMs + (opts.gapMs ?? 200)) continue;
    const t = tMs / 1000;
    const p = opts.pulse === false ? 0 : Math.cos((2 * Math.PI * (opts.bpm ?? 72) * t) / 60);
    const breath = 1 + 0.01 * Math.sin((2 * Math.PI * (opts.breathsPerMin ?? 15) * t) / 60);
    const noise = () => 0.15 * gaussian(rand);
    out.push({
      tMs,
      r: 180 * breath * (1 + 0.004 * 0.33 * p) + noise(),
      g: 120 * breath * (1 + 0.004 * 0.77 * p) + noise(),
      b: 100 * breath * (1 + 0.004 * 0.53 * p) + noise(),
    });
  }
  return out;
}

const CONTEXT = { recentActivity: false, recentCaffeine: false, ageBand: '30-39' as const };

describe('computeVitals', () => {
  it('estimates heart rate within 3 bpm from uneven 30 fps frames and returns a schema-valid result', () => {
    const { result } = computeVitals(samples({ seconds: 62, bpm: 72 }), { motion: 0.1, lightingOk: true, context: CONTEXT });

    expect(VitalsResultSchema.safeParse(result).success).toBe(true);
    expect(Math.abs((result.vitals.heartRateBpm?.value ?? 0) - 72)).toBeLessThanOrEqual(3);
    expect(result.vitals.heartRateBpm?.source).toBe('CAMERA');
  });

  it('estimates breathing rate within 2 breaths/min from the baseline', () => {
    const { result } = computeVitals(samples({ seconds: 62, bpm: 70, breathsPerMin: 14 }), {
      motion: 0.1,
      lightingOk: true,
      context: CONTEXT,
    });

    expect(Math.abs((result.vitals.respiratoryRateBrpm?.value ?? 0) - 14)).toBeLessThanOrEqual(2);
  });

  it('shows no camera measure for a signal with no pulse in it', () => {
    const { result, quality } = computeVitals(samples({ seconds: 62, pulse: false }), {
      motion: 0.1,
      lightingOk: true,
      context: CONTEXT,
    });

    expect(quality.overall).toBe('POOR');
    expect(result.vitals.heartRateBpm).toBeNull();
    expect(result.vitals.respiratoryRateBrpm).toBeNull();
    expect(result.vitals.hrvRmssdMs).toBeNull();
    expect(result.vitals.relaxationLevel).toBeNull();
  });

  it('keeps heart rate but withholds relaxation across a 100–250 ms frame gap', () => {
    const { result, quality } = computeVitals(samples({ seconds: 62, gapAtMs: 20_000, gapMs: 150, dropRate: 0 }), {
      motion: 0.1,
      lightingOk: true,
      context: CONTEXT,
    });

    expect(quality.maxGapMs).toBeGreaterThan(100);
    expect(result.vitals.heartRateBpm).not.toBeNull();
    expect(result.vitals.hrvRmssdMs).toBeNull();
    expect(result.vitals.relaxationLevel).toBeNull();
  });

  it('withholds every measure when a frame gap exceeds 250 ms', () => {
    const { result, quality } = computeVitals(samples({ seconds: 62, gapAtMs: 20_000, gapMs: 400 }), {
      motion: 0.1,
      lightingOk: true,
      context: CONTEXT,
    });

    expect(quality.maxGapMs).toBeGreaterThan(250);
    expect(result.vitals.heartRateBpm).toBeNull();
  });

  it('withholds breathing and relaxation from a 20 second scan', () => {
    const { result } = computeVitals(samples({ seconds: 20 }), { motion: 0.1, lightingOk: true, context: CONTEXT });

    expect(result.vitals.heartRateBpm).not.toBeNull();
    expect(result.vitals.respiratoryRateBrpm).toBeNull();
    expect(result.vitals.relaxationLevel).toBeNull();
  });

  it('reports heavy motion and poor lighting, and then shows nothing', () => {
    const moving = computeVitals(samples({ seconds: 62 }), { motion: 0.8, lightingOk: true, context: CONTEXT });
    const dark = computeVitals(samples({ seconds: 62 }), { motion: 0.1, lightingOk: false, context: CONTEXT });

    expect(moving.result.quality.motion).toBe('HIGH');
    expect(moving.result.vitals.heartRateBpm).toBeNull();
    expect(dark.result.quality.lighting).toBe('POOR');
    expect(dark.result.vitals.heartRateBpm).toBeNull();
  });

  it('leaves the relaxation level out without an age band', () => {
    const { result } = computeVitals(samples({ seconds: 62 }), {
      motion: 0.1,
      lightingOk: true,
      context: { ...CONTEXT, ageBand: null },
    });

    expect(result.vitals.relaxationLevel).toBeNull();
  });

  it('adds device readings tagged with their source', () => {
    const { result } = computeVitals(samples({ seconds: 62 }), {
      motion: 0.1,
      lightingOk: true,
      context: CONTEXT,
      deviceReadings: { bloodPressure: { systolic: 128, diastolic: 82 }, spo2Pct: 97 },
    });

    expect(result.vitals.bloodPressure).toEqual({ value: { systolic: 128, diastolic: 82 }, source: 'DEVICE_ENTERED' });
    expect(result.vitals.spo2Pct).toEqual({ value: 97, source: 'DEVICE_ENTERED' });
  });

  it('carries only the schema fields: no samples, beats or waveform', () => {
    const { result } = computeVitals(samples({ seconds: 62 }), { motion: 0.1, lightingOk: true, context: CONTEXT });

    expect(Object.keys(result).sort()).toEqual(['context', 'measurement', 'quality', 'vitals']);
    expect(JSON.stringify(result)).not.toMatch(/tMs|beats|waveform|pulse/);
  });

  it('returns an all-null result rather than throwing for too few samples', () => {
    const { result } = computeVitals(samples({ seconds: 1 }), { motion: 0, lightingOk: true, context: CONTEXT });

    expect(VitalsResultSchema.safeParse(result).success).toBe(true);
    expect(result.vitals.heartRateBpm).toBeNull();
  });
});

describe('withDeviceReadings', () => {
  const base = () => computeVitals(samples({ seconds: 62 }), { motion: 0.1, lightingOk: true, context: CONTEXT }).result;

  it('adds readings typed in after the scan without touching the camera measures', () => {
    const before = base();
    const after = withDeviceReadings(before, { bloodPressure: { systolic: 118, diastolic: 76 }, spo2Pct: 98 });

    expect(after.vitals.bloodPressure).toEqual({ value: { systolic: 118, diastolic: 76 }, source: 'DEVICE_ENTERED' });
    expect(after.vitals.spo2Pct).toEqual({ value: 98, source: 'DEVICE_ENTERED' });
    expect(after.vitals.heartRateBpm).toEqual(before.vitals.heartRateBpm);
  });

  it('clears a reading the user removes', () => {
    const withBp = withDeviceReadings(base(), { bloodPressure: { systolic: 118, diastolic: 76 } });

    expect(withDeviceReadings(withBp, { bloodPressure: null }).vitals.bloodPressure).toBeNull();
  });

  it('throws on an implausible reading instead of producing an invalid result', () => {
    expect(() => withDeviceReadings(base(), { bloodPressure: { systolic: 70, diastolic: 90 } })).toThrow();
  });
});

describe('computeVitals scan issues', () => {
  it('lists no issues for a clean scan', () => {
    const { issues } = computeVitals(samples({ seconds: 62, bpm: 72 }), { motion: 0.1, lightingOk: true, context: CONTEXT });
    expect(issues).toEqual([]);
  });

  it('names a dark face, movement and a lost face, most actionable first', () => {
    const { issues } = computeVitals(samples({ seconds: 62, bpm: 72 }), {
      motion: 0.9,
      lightingOk: false,
      lightingIssue: 'too_dark',
      faceMissingFraction: 0.3,
      context: CONTEXT,
    });
    expect(issues).toEqual(['face_lost', 'too_dark', 'moving']);
  });

  it('blames a slow camera for a long frame gap', () => {
    const { issues } = computeVitals(samples({ seconds: 62, bpm: 72, gapAtMs: 20_000, gapMs: 400 }), {
      motion: 0.1,
      lightingOk: true,
      context: CONTEXT,
    });
    expect(issues).toContain('camera_slow');
  });

  it('reports a weak pulse when the skin colour carries no heartbeat', () => {
    const { issues } = computeVitals(samples({ seconds: 62, pulse: false }), { motion: 0.1, lightingOk: true, context: CONTEXT });
    expect(issues).toEqual(['weak_pulse']);
  });
});

describe('computeLiveReadings', () => {
  it('shows nothing in the first few seconds', () => {
    expect(computeLiveReadings(samples({ seconds: 4, bpm: 72 }))).toEqual({ heartRateBpm: null, breathingRateBrpm: null });
  });

  it('shows a heart rate within 4 bpm from about 8 seconds in, but no breathing rate yet', () => {
    const live = computeLiveReadings(samples({ seconds: 8, bpm: 84 }));
    expect(Math.abs((live.heartRateBpm ?? 0) - 84)).toBeLessThanOrEqual(4);
    expect(live.breathingRateBrpm).toBeNull();
  });

  it('follows the latest seconds, so a changing heart rate shows its current value', () => {
    const early = samples({ seconds: 30, bpm: 66, seed: 3 });
    const late = samples({ seconds: 12, bpm: 90, seed: 4 }).map((s) => ({ ...s, tMs: s.tMs + 30_000 }));
    const live = computeLiveReadings([...early, ...late]);
    expect(Math.abs((live.heartRateBpm ?? 0) - 90)).toBeLessThanOrEqual(4);
  });

  it('adds the breathing rate once there are 30 seconds of signal', () => {
    const live = computeLiveReadings(samples({ seconds: 32, bpm: 70, breathsPerMin: 14 }));
    expect(Math.abs((live.breathingRateBrpm ?? 0) - 14)).toBeLessThanOrEqual(2);
  });

  it('shows nothing rather than a guess when there is no pulse', () => {
    expect(computeLiveReadings(samples({ seconds: 32, pulse: false }))).toEqual({ heartRateBpm: null, breathingRateBrpm: null });
  });
});
