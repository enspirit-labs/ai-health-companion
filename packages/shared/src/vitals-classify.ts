import type { RiskLevel } from './assessment-types';
import type { VitalSource, VitalsResult } from './vitals-result';

export type VitalMeasure = 'heartRate' | 'breathingRate' | 'bloodPressure' | 'oxygenSaturation';

/**
 * NORMAL / LOW / HIGH: inside, below or above the typical resting range.
 * OUT_OF_RANGE: implausible for a resting camera reading — retake, don't score.
 * URGENT: a device reading well outside the typical range — seek care.
 */
export type VitalStatus = 'NORMAL' | 'LOW' | 'HIGH' | 'OUT_OF_RANGE' | 'URGENT';

export interface VitalFinding {
  measure: VitalMeasure;
  status: VitalStatus;
  riskLevel: RiskLevel;
  source: VitalSource;
}

export interface VitalsClassification {
  riskLevel: RiskLevel;
  urgent: boolean;
  retakeAdvised: boolean;
  findings: VitalFinding[];
}

const RISK_ORDER: readonly RiskLevel[] = ['LOW', 'MODERATE', 'ELEVATED', 'HIGH'];

/**
 * Fixed thresholds (AC4). Wellness ranges, not diagnostic cut-offs:
 * they decide which message a reading gets, and the AI can never override them.
 */
export const VITALS_THRESHOLDS = {
  spo2UrgentBelow: 92,
  spo2LowBelow: 95,
  systolicUrgentAt: 180,
  diastolicUrgentAt: 120,
  systolicHighAt: 140,
  diastolicHighAt: 90,
  systolicAboveTypicalAt: 130,
  diastolicAboveTypicalAt: 80,
  systolicLowBelow: 90,
  diastolicLowBelow: 60,
  heartRateOutOfRangeBelow: 40,
  heartRateOutOfRangeAbove: 130,
  heartRateHighAbove: 100,
  heartRateLowBelow: 50,
  breathingOutOfRangeAbove: 30,
  breathingHighAbove: 20,
  breathingLowBelow: 8,
} as const;

/** Sorts each shown value into a range and decides urgency. Missing values never trigger anything. */
export function classifyVitals(vitals: VitalsResult['vitals']): VitalsClassification {
  const t = VITALS_THRESHOLDS;
  const findings: VitalFinding[] = [];

  const heartRate = vitals.heartRateBpm?.value;
  if (heartRate !== undefined) {
    findings.push(
      heartRate < t.heartRateOutOfRangeBelow || heartRate > t.heartRateOutOfRangeAbove
        ? finding('heartRate', 'OUT_OF_RANGE', 'ELEVATED', 'CAMERA')
        : heartRate > t.heartRateHighAbove
          ? finding('heartRate', 'HIGH', 'MODERATE', 'CAMERA')
          : heartRate < t.heartRateLowBelow
            ? finding('heartRate', 'LOW', 'LOW', 'CAMERA')
            : finding('heartRate', 'NORMAL', 'LOW', 'CAMERA'),
    );
  }

  const breathing = vitals.respiratoryRateBrpm?.value;
  if (breathing !== undefined) {
    findings.push(
      breathing > t.breathingOutOfRangeAbove
        ? finding('breathingRate', 'OUT_OF_RANGE', 'ELEVATED', 'CAMERA')
        : breathing > t.breathingHighAbove
          ? finding('breathingRate', 'HIGH', 'MODERATE', 'CAMERA')
          : breathing < t.breathingLowBelow
            ? finding('breathingRate', 'LOW', 'MODERATE', 'CAMERA')
            : finding('breathingRate', 'NORMAL', 'LOW', 'CAMERA'),
    );
  }

  const bp = vitals.bloodPressure?.value;
  if (bp) {
    const { systolic: s, diastolic: d } = bp;
    findings.push(
      s >= t.systolicUrgentAt || d >= t.diastolicUrgentAt
        ? finding('bloodPressure', 'URGENT', 'HIGH', 'DEVICE_ENTERED')
        : s >= t.systolicHighAt || d >= t.diastolicHighAt
          ? finding('bloodPressure', 'HIGH', 'ELEVATED', 'DEVICE_ENTERED')
          : s >= t.systolicAboveTypicalAt || d >= t.diastolicAboveTypicalAt
            ? finding('bloodPressure', 'HIGH', 'MODERATE', 'DEVICE_ENTERED')
            : s < t.systolicLowBelow || d < t.diastolicLowBelow
              ? finding('bloodPressure', 'LOW', 'MODERATE', 'DEVICE_ENTERED')
              : finding('bloodPressure', 'NORMAL', 'LOW', 'DEVICE_ENTERED'),
    );
  }

  const spo2 = vitals.spo2Pct?.value;
  if (spo2 !== undefined) {
    findings.push(
      spo2 < t.spo2UrgentBelow
        ? finding('oxygenSaturation', 'URGENT', 'HIGH', 'DEVICE_ENTERED')
        : spo2 < t.spo2LowBelow
          ? finding('oxygenSaturation', 'LOW', 'MODERATE', 'DEVICE_ENTERED')
          : finding('oxygenSaturation', 'NORMAL', 'LOW', 'DEVICE_ENTERED'),
    );
  }

  const riskLevel = findings.reduce<RiskLevel>(
    (worst, f) => (RISK_ORDER.indexOf(f.riskLevel) > RISK_ORDER.indexOf(worst) ? f.riskLevel : worst),
    'LOW',
  );
  return {
    riskLevel,
    urgent: findings.some((f) => f.status === 'URGENT'),
    retakeAdvised: findings.some((f) => f.status === 'OUT_OF_RANGE'),
    findings,
  };
}

function finding(measure: VitalMeasure, status: VitalStatus, riskLevel: RiskLevel, source: VitalSource): VitalFinding {
  return { measure, status, riskLevel, source };
}

/**
 * The score stored for a Vitals Scan, derived from the fixed risk level so the
 * two can never disagree. Chosen so the API's `riskLevelForScore` maps each
 * score back to the same level (checked in the API test suite).
 */
export const VITALS_SCORE_BY_RISK: Record<RiskLevel, number> = {
  LOW: 85,
  MODERATE: 65,
  ELEVATED: 45,
  HIGH: 25,
};

export function scoreForRiskLevel(riskLevel: RiskLevel): number {
  return VITALS_SCORE_BY_RISK[riskLevel];
}
