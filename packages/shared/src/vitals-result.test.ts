import { describe, expect, it } from 'vitest';
import { VitalsResultSchema } from './vitals-result';
import { validVitalsResult } from './vitals-test-fixtures';

describe('VitalsResultSchema', () => {
  it('accepts a complete valid result', () => {
    expect(VitalsResultSchema.safeParse(validVitalsResult).success).toBe(true);
  });

  it('accepts gated-out measures as null', () => {
    const gated = {
      ...validVitalsResult,
      vitals: { ...validVitalsResult.vitals, respiratoryRateBrpm: null, hrvRmssdMs: null, relaxationLevel: null },
    };
    expect(VitalsResultSchema.safeParse(gated).success).toBe(true);
  });

  it.each([
    ['an unknown top-level key', { ...validVitalsResult, extra: 1 }],
    ['beat-by-beat intervals', { ...validVitalsResult, ibiMs: [800, 810] }],
    ['a waveform', { ...validVitalsResult, waveform: [0.1, 0.2] }],
    ['a user id', { ...validVitalsResult, userId: 'u1' }],
    ['an email inside context', { ...validVitalsResult, context: { ...validVitalsResult.context, email: 'a@b.c' } }],
    ['a name inside context', { ...validVitalsResult, context: { ...validVitalsResult.context, name: 'Asha' } }],
    ['skin tone', { ...validVitalsResult, context: { ...validVitalsResult.context, skinTone: 5 } }],
    [
      'an experimental BP estimate',
      { ...validVitalsResult, vitals: { ...validVitalsResult.vitals, estimatedBp: { value: { systolic: 120, diastolic: 80 }, source: 'CAMERA' } } },
    ],
    ['an experimental SpO2 estimate', { ...validVitalsResult, vitals: { ...validVitalsResult.vitals, estimatedSpo2: { value: 97, source: 'CAMERA' } } }],
    [
      'a device reading tagged CAMERA',
      { ...validVitalsResult, vitals: { ...validVitalsResult.vitals, spo2Pct: { value: 97, source: 'CAMERA' } } },
    ],
    [
      'a camera reading tagged DEVICE_ENTERED',
      { ...validVitalsResult, vitals: { ...validVitalsResult.vitals, heartRateBpm: { value: 72, source: 'DEVICE_ENTERED' } } },
    ],
    [
      'beats hidden inside a measurement',
      { ...validVitalsResult, measurement: { ...validVitalsResult.measurement, beats: [1, 2] } },
    ],
  ])('rejects %s', (_label, payload) => {
    expect(VitalsResultSchema.safeParse(payload).success).toBe(false);
  });

  it.each([
    ['diastolic above systolic', { systolic: 80, diastolic: 120 }],
    ['an implausible systolic', { systolic: 400, diastolic: 80 }],
  ])('rejects a blood pressure with %s', (_label, value) => {
    const payload = { ...validVitalsResult, vitals: { ...validVitalsResult.vitals, bloodPressure: { value, source: 'DEVICE_ENTERED' } } };
    expect(VitalsResultSchema.safeParse(payload).success).toBe(false);
  });

  it('rejects an SpO2 above 100', () => {
    const payload = { ...validVitalsResult, vitals: { ...validVitalsResult.vitals, spo2Pct: { value: 101, source: 'DEVICE_ENTERED' } } };
    expect(VitalsResultSchema.safeParse(payload).success).toBe(false);
  });
});
