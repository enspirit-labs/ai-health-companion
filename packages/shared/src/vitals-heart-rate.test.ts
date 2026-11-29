import { describe, expect, it } from 'vitest';
import { estimateHeartRate } from './vitals-heart-rate';
import { resampleUniform } from './vitals-dsp';
import { cosinePulse, unevenFrameTimesMs, uniformTimes, withNoise } from './vitals-test-signals';

const FS = 30;

describe('estimateHeartRate', () => {
  it.each([48, 72, 120, 180])('estimates %i bpm from a noisy 30 fps signal to within 2 bpm', (bpm) => {
    const pulse = withNoise(cosinePulse(uniformTimes(30, FS), bpm), 0.5, bpm);
    const hr = estimateHeartRate(pulse, FS);
    expect(hr).not.toBeNull();
    expect(Math.abs((hr ?? 0) - bpm)).toBeLessThanOrEqual(2);
  });

  it('stays within 2 bpm when frames are dropped and jittered, after resampling', () => {
    const timesMs = unevenFrameTimesMs(30, FS, { dropRate: 0.15, jitterMs: 6, seed: 7 });
    const values = withNoise(cosinePulse(timesMs.map((ms) => ms / 1000), 66), 0.3, 3);
    const hr = estimateHeartRate(resampleUniform(timesMs, values, FS), FS);
    expect(Math.abs((hr ?? 0) - 66)).toBeLessThanOrEqual(2);
  });

  it('returns null for a signal shorter than 5 seconds', () => {
    expect(estimateHeartRate(cosinePulse(uniformTimes(4, FS), 72), FS)).toBeNull();
  });

  it('returns null for an empty or constant signal, never NaN', () => {
    expect(estimateHeartRate([], FS)).toBeNull();
    expect(estimateHeartRate(new Array(600).fill(1), FS)).toBeNull();
  });
});
