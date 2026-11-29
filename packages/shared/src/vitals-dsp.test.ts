import { describe, expect, it } from 'vitest';
import { bandpass, detrend, posProject, resampleUniform, spectralPeak } from './vitals-dsp';
import { cosinePulse, rgbFromPulse, uniformTimes } from './vitals-test-signals';

const FS = 30;

describe('resampleUniform', () => {
  it('linearly interpolates uneven samples onto an even grid at the target rate', () => {
    const out = resampleUniform([0, 100, 300], [0, 1, 3], 10);
    expect(out).toHaveLength(4);
    out.forEach((v, i) => expect(v).toBeCloseTo(i * 1, 6));
  });

  it('returns an empty array when there are fewer than two samples', () => {
    expect(resampleUniform([0], [1], 30)).toEqual([]);
  });
});

describe('detrend', () => {
  it('removes a slow drift while keeping a faster oscillation', () => {
    const t = uniformTimes(30, FS);
    const pulse = cosinePulse(t, 72);
    const drifted = pulse.map((p, i) => p + 5 + 0.2 * (t[i] ?? 0));
    const out = detrend(drifted);
    const residual = out.map((v, i) => v - (pulse[i] ?? 0));
    const inner = residual.slice(FS * 2, -FS * 2);
    expect(Math.max(...inner.map(Math.abs))).toBeLessThan(0.15);
  });
});

describe('bandpass', () => {
  it('keeps an in-band tone and removes an out-of-band one', () => {
    const t = uniformTimes(30, FS);
    const inBand = cosinePulse(t, 72);
    const outOfBand = t.map((s) => Math.cos(2 * Math.PI * 8 * s));
    const out = bandpass(
      inBand.map((v, i) => v + (outOfBand[i] ?? 0)),
      FS,
      0.7,
      3.5,
    );
    const err = out.slice(FS * 2, -FS * 2).map((v, i) => v - (inBand[i + FS * 2] ?? 0));
    expect(Math.max(...err.map(Math.abs))).toBeLessThan(0.1);
  });
});

describe('spectralPeak', () => {
  it('finds a tone frequency to within 0.01 Hz', () => {
    const t = uniformTimes(30, FS);
    const peak = spectralPeak(cosinePulse(t, 75), FS, 0.7, 3.5);
    expect(peak?.frequencyHz).toBeCloseTo(1.25, 2);
  });

  it('returns null for a constant signal', () => {
    expect(spectralPeak(new Array(900).fill(3), FS, 0.7, 3.5)).toBeNull();
  });
});

describe('posProject', () => {
  it('recovers the pulse under a large common-mode brightness ramp', () => {
    const t = uniformTimes(30, FS);
    const pulse = cosinePulse(t, 72);
    const intensity = t.map((s) => 1 + 0.3 * (s / 30));
    const { r, g, b } = rgbFromPulse(pulse, { intensity });
    const out = posProject(r, g, b, FS);
    const peak = spectralPeak(out, FS, 0.7, 3.5);
    expect((peak?.frequencyHz ?? 0) * 60).toBeCloseTo(72, 0);
    const corr = correlation(out.slice(FS * 2, -FS * 2), pulse.slice(FS * 2, -FS * 2));
    expect(corr).toBeGreaterThan(0.9);
  });

  it('returns zeros rather than NaN for constant channels', () => {
    const flat = new Array(300).fill(100);
    expect(posProject(flat, flat, flat, FS).every((v) => v === 0)).toBe(true);
  });
});

function correlation(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  const ma = a.slice(0, n).reduce((s, v) => s + v, 0) / n;
  const mb = b.slice(0, n).reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const x = (a[i] ?? 0) - ma;
    const y = (b[i] ?? 0) - mb;
    num += x * y;
    da += x * x;
    db += y * y;
  }
  return num / Math.sqrt(da * db);
}
