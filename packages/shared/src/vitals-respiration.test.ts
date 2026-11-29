import { describe, expect, it } from 'vitest';
import { estimateRespiratoryRate } from './vitals-respiration';
import { cosinePulse, seededRandom, gaussian, uniformTimes } from './vitals-test-signals';

const FS = 30;

function beatsOf(t: number[], pulse: number[]) {
  const beats: { timeSec: number; amplitude: number }[] = [];
  for (let i = 1; i < pulse.length - 1; i++) {
    const v = pulse[i] ?? 0;
    if (v > (pulse[i - 1] ?? 0) && v >= (pulse[i + 1] ?? 0) && v > 0) beats.push({ timeSec: t[i] ?? 0, amplitude: v });
  }
  return beats;
}

describe('estimateRespiratoryRate', () => {
  it.each([12, 20])('finds %i breaths/min from baseline modulation to within 2', (brpm) => {
    const t = uniformTimes(60, FS);
    const rand = seededRandom(brpm);
    const baseline = t.map((s) => 1 + 0.02 * Math.sin((2 * Math.PI * brpm * s) / 60) + 0.003 * gaussian(rand));
    const pulse = cosinePulse(t, 70);
    const rr = estimateRespiratoryRate(baseline, FS, beatsOf(t, pulse));
    expect(Math.abs((rr ?? 0) - brpm)).toBeLessThanOrEqual(2);
  });

  it.each([12, 20])('finds %i breaths/min from pulse amplitude modulation to within 2', (brpm) => {
    const t = uniformTimes(60, FS);
    const rand = seededRandom(brpm + 100);
    const pulse = t.map((s) => (1 + 0.3 * Math.sin((2 * Math.PI * brpm * s) / 60)) * Math.cos((2 * Math.PI * 70 * s) / 60));
    const baseline = t.map(() => 1 + 0.003 * gaussian(rand));
    const rr = estimateRespiratoryRate(baseline, FS, beatsOf(t, pulse));
    expect(Math.abs((rr ?? 0) - brpm)).toBeLessThanOrEqual(2);
  });

  it('returns null for less than 20 seconds of signal', () => {
    const t = uniformTimes(15, FS);
    expect(estimateRespiratoryRate(t.map(() => 1), FS, [])).toBeNull();
  });
});
