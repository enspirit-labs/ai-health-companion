import { describe, expect, it } from 'vitest';
import { computeRmssd, detectBeats } from './vitals-hrv';
import { beatTimesFromIbis, pulseFromBeats, uniformTimes } from './vitals-test-signals';

const FS = 30;

// A low-variability series (true RMSSD around 15 ms), so 30 fps quantisation
// without interpolation would visibly inflate it.
const IBIS_MS = Array.from({ length: 70 }, (_, k) => 800 + 12 * Math.sin(k * 0.9) + 4 * Math.cos(k * 2.3));

function trueRmssd(ibis: number[]): number {
  const diffs = ibis.slice(1).map((v, i) => v - (ibis[i] ?? v));
  return Math.sqrt(diffs.reduce((s, d) => s + d * d, 0) / diffs.length);
}

function signalFor(ibis: number[]) {
  const beats = beatTimesFromIbis(ibis);
  const t = uniformTimes((beats[beats.length - 1] ?? 0) + 1, FS);
  return { beats, pulse: pulseFromBeats(t, beats) };
}

describe('detectBeats', () => {
  it('finds each beat to within 5 ms using sub-sample interpolation', () => {
    const { beats, pulse } = signalFor(IBIS_MS);
    const found = detectBeats(pulse, FS);
    const inner = beats.slice(2, -2);
    for (const truth of inner) {
      const nearest = found.reduce((best, b) => (Math.abs(b - truth) < Math.abs(best - truth) ? b : best), Infinity);
      expect(Math.abs(nearest - truth) * 1000).toBeLessThan(5);
    }
  });

  it('never reports two beats closer than a 180 bpm interval', () => {
    const { pulse } = signalFor(IBIS_MS);
    const found = detectBeats(pulse, FS);
    found.slice(1).forEach((b, i) => expect(b - (found[i] ?? 0)).toBeGreaterThanOrEqual(1 / 3));
  });
});

describe('computeRmssd', () => {
  it('matches the analytic RMSSD to within 3 ms after 30 fps sampling with interpolation', () => {
    const { pulse } = signalFor(IBIS_MS);
    const rmssd = computeRmssd(detectBeats(pulse, FS).slice(1, -1));
    expect(Math.abs((rmssd ?? 0) - trueRmssd(IBIS_MS))).toBeLessThan(3);
  });

  it('misses by more than 3 ms without interpolation, which is why interpolation is on', () => {
    const { pulse } = signalFor(IBIS_MS);
    const rmssd = computeRmssd(detectBeats(pulse, FS, { interpolate: false }).slice(1, -1));
    expect(Math.abs((rmssd ?? 0) - trueRmssd(IBIS_MS))).toBeGreaterThan(3);
  });

  it('returns null with fewer than 10 beats', () => {
    expect(computeRmssd([0, 0.8, 1.6, 2.4])).toBeNull();
  });
});
