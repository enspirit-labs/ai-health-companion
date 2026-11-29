/**
 * Shared vitals test payloads. Test-only: not exported from
 * index.ts. All values are synthetic — no real person's readings.
 */
import type { VitalsResult } from './vitals-result';

export const validVitalsResult: VitalsResult = {
  measurement: { durationSec: 60, method: 'rppg-pos', effectiveFps: 29.6 },
  quality: { overall: 'GOOD', motion: 'LOW', lighting: 'OK' },
  vitals: {
    heartRateBpm: { value: 72, source: 'CAMERA' },
    respiratoryRateBrpm: { value: 15, source: 'CAMERA' },
    hrvRmssdMs: { value: 41, source: 'CAMERA' },
    relaxationLevel: { value: 3, source: 'CAMERA' },
    bloodPressure: { value: { systolic: 122, diastolic: 78 }, source: 'DEVICE_ENTERED' },
    spo2Pct: { value: 97, source: 'DEVICE_ENTERED' },
  },
  context: { recentActivity: false, recentCaffeine: false, ageBand: '30-39' },
};
