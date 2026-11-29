import { describe, expect, it } from 'vitest';
import { ageBandForAge, relaxationLevel } from './vitals-relaxation';

describe('relaxationLevel', () => {
  it('maps RMSSD near the age-band reference to the middle level', () => {
    expect(relaxationLevel(35, '30-39')).toBe(3);
  });

  it('gives a higher level for the same RMSSD in an older age band', () => {
    expect(relaxationLevel(30, '60+')).toBeGreaterThan(relaxationLevel(30, '18-29'));
  });

  it.each([
    [10, 1],
    [25, 2],
    [35, 3],
    [50, 4],
    [70, 5],
  ])('maps %i ms in the 30-39 band to level %i', (rmssd, level) => {
    expect(relaxationLevel(rmssd, '30-39')).toBe(level);
  });
});

describe('ageBandForAge', () => {
  it.each([
    [18, '18-29'],
    [29, '18-29'],
    [30, '30-39'],
    [45, '40-49'],
    [59, '50-59'],
    [60, '60+'],
    [97, '60+'],
  ])('puts age %i in the %s band', (age, band) => {
    expect(ageBandForAge(age)).toBe(band);
  });

  it.each([null, undefined, 17, Number.NaN])('returns null for a missing or out-of-range age (%s)', (age) => {
    expect(ageBandForAge(age)).toBeNull();
  });
});
