import { describe, expect, it } from 'vitest';
import { classifyVitals, scoreForRiskLevel } from './vitals-classify';
import type { VitalsResult } from './vitals-result';

const empty: VitalsResult['vitals'] = {
  heartRateBpm: null,
  respiratoryRateBrpm: null,
  hrvRmssdMs: null,
  relaxationLevel: null,
  bloodPressure: null,
  spo2Pct: null,
};

const withVitals = (v: Partial<VitalsResult['vitals']>) => ({ ...empty, ...v });
const hr = (value: number) => withVitals({ heartRateBpm: { value, source: 'CAMERA' } });
const rr = (value: number) => withVitals({ respiratoryRateBrpm: { value, source: 'CAMERA' } });
const spo2 = (value: number) => withVitals({ spo2Pct: { value, source: 'DEVICE_ENTERED' } });
const bp = (systolic: number, diastolic: number) =>
  withVitals({ bloodPressure: { value: { systolic, diastolic }, source: 'DEVICE_ENTERED' } });

describe('classifyVitals', () => {
  it.each([
    ['SpO2 91', spo2(91), 'HIGH', true],
    ['SpO2 92', spo2(92), 'MODERATE', false],
    ['SpO2 95', spo2(95), 'LOW', false],
    ['systolic 179', bp(179, 80), 'ELEVATED', false],
    ['systolic 180', bp(180, 80), 'HIGH', true],
    ['diastolic 119', bp(150, 119), 'ELEVATED', false],
    ['diastolic 120', bp(150, 120), 'HIGH', true],
    ['systolic 139', bp(139, 70), 'MODERATE', false],
    ['systolic 140', bp(140, 70), 'ELEVATED', false],
    ['diastolic 89', bp(120, 89), 'MODERATE', false],
    ['diastolic 90', bp(120, 90), 'ELEVATED', false],
    ['BP 118/76', bp(118, 76), 'LOW', false],
    ['HR 39', hr(39), 'ELEVATED', false],
    ['HR 40', hr(40), 'LOW', false],
    ['HR 72', hr(72), 'LOW', false],
    ['HR 130', hr(130), 'MODERATE', false],
    ['HR 131', hr(131), 'ELEVATED', false],
    ['breathing 30', rr(30), 'MODERATE', false],
    ['breathing 31', rr(31), 'ELEVATED', false],
    ['breathing 15', rr(15), 'LOW', false],
  ])('%s → risk %s, urgent %s', (_label, vitals, risk, urgent) => {
    const c = classifyVitals(vitals);
    expect(c.riskLevel).toBe(risk);
    expect(c.urgent).toBe(urgent);
  });

  it('marks out-of-range camera readings for a retake rather than as urgent', () => {
    const c = classifyVitals(hr(150));
    expect(c.retakeAdvised).toBe(true);
    expect(c.urgent).toBe(false);
  });

  it('never triggers anything from missing values', () => {
    const c = classifyVitals(empty);
    expect(c).toMatchObject({ riskLevel: 'LOW', urgent: false, retakeAdvised: false, findings: [] });
  });

  it('takes the worst level across measures and records each source', () => {
    const c = classifyVitals(
      withVitals({
        heartRateBpm: { value: 72, source: 'CAMERA' },
        bloodPressure: { value: { systolic: 185, diastolic: 95 }, source: 'DEVICE_ENTERED' },
        spo2Pct: { value: 97, source: 'DEVICE_ENTERED' },
      }),
    );
    expect(c.riskLevel).toBe('HIGH');
    expect(c.urgent).toBe(true);
    expect(c.findings.find((f) => f.measure === 'heartRate')?.source).toBe('CAMERA');
    expect(c.findings.find((f) => f.measure === 'bloodPressure')?.source).toBe('DEVICE_ENTERED');
  });

  it('does not classify HRV or the relaxation level (beta, no risk)', () => {
    const c = classifyVitals(withVitals({ hrvRmssdMs: { value: 5, source: 'CAMERA' }, relaxationLevel: { value: 1, source: 'CAMERA' } }));
    expect(c.findings).toEqual([]);
    expect(c.riskLevel).toBe('LOW');
  });
});

describe('scoreForRiskLevel', () => {
  it('gives a strictly lower score for each worse risk level', () => {
    const scores = (['LOW', 'MODERATE', 'ELEVATED', 'HIGH'] as const).map(scoreForRiskLevel);
    scores.slice(1).forEach((s, i) => expect(s).toBeLessThan(scores[i] ?? 0));
  });
});
