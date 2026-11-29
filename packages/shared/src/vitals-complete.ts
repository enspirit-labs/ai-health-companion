import { z } from 'zod';
import type { AiObservation, AiRecommendation, AiStructuredOutput } from './ai-output';
import { WELLNESS_DISCLAIMER } from './constants';
import type { OutputLanguage } from './output-language';
import { classifyVitals, scoreForRiskLevel, type VitalFinding, type VitalMeasure } from './vitals-classify';
import { VITALS_COPY, type VitalsCopy } from './vitals-copy';
import type { VitalsResult } from './vitals-result';
import type { SignalQualityLevel } from './vitals-signal-quality';

/**
 * Optional body for POST /assessments/:id/complete. Only Vitals
 * reads `aiExplanation`; every other assessment ignores it, and a request with
 * no body behaves exactly as before.
 */
export const CompleteAssessmentSchema = z
  .object({
    aiExplanation: z.boolean().optional(),
  })
  .strict();
export type CompleteAssessmentInput = z.infer<typeof CompleteAssessmentSchema>;

const CONFIDENCE_BY_QUALITY: Record<SignalQualityLevel, number> = { GOOD: 80, FAIR: 60, POOR: 35 };

/**
 * The deterministic Vitals result: built from the fixed rules and fixed copy,
 * with no AI involved. This is what is saved first on completion; an optional
 * AI explanation may add to its text afterwards but never changes its risk
 * level or score.
 */
export function buildVitalsOutput(result: VitalsResult, language: OutputLanguage): AiStructuredOutput {
  const copy = VITALS_COPY[language];
  const classification = classifyVitals(result.vitals);
  const byMeasure = new Map<VitalMeasure, VitalFinding>(classification.findings.map((f) => [f.measure, f]));
  const v = result.vitals;
  const observations: AiObservation[] = [];

  if (v.heartRateBpm) observations.push(observe('heartRate', copy.heartRate(v.heartRateBpm.value), byMeasure.get('heartRate'), copy));
  if (v.respiratoryRateBrpm) {
    observations.push(observe('breathingRate', copy.breathingRate(v.respiratoryRateBrpm.value), byMeasure.get('breathingRate'), copy));
  }
  if (v.relaxationLevel) observations.push({ label: 'relaxationLevel', value: copy.relaxationLevel(v.relaxationLevel.value) });
  if (v.bloodPressure) {
    const { systolic, diastolic } = v.bloodPressure.value;
    observations.push(observe('bloodPressure', copy.bloodPressure(systolic, diastolic), byMeasure.get('bloodPressure'), copy));
  }
  if (v.spo2Pct) {
    observations.push(observe('oxygenSaturation', copy.oxygenSaturation(v.spo2Pct.value), byMeasure.get('oxygenSaturation'), copy));
  }
  observations.push({ label: 'signalQuality', value: copy.signalQuality[result.quality.overall] });

  const recommendations: AiRecommendation[] = [];
  const rec = (key: keyof VitalsCopy['recommendations'], priority: AiRecommendation['priority']) =>
    recommendations.push({ ...copy.recommendations[key], priority });
  if (classification.urgent) rec('urgent', 'HIGH');
  if (classification.retakeAdvised) rec('retake', 'MEDIUM');
  if (!classification.urgent && (classification.riskLevel === 'MODERATE' || classification.riskLevel === 'ELEVATED')) {
    rec('checkAgain', 'MEDIUM');
  }
  rec('track', 'LOW');

  return {
    score: scoreForRiskLevel(classification.riskLevel),
    observations,
    recommendations,
    riskLevel: classification.riskLevel,
    confidence: CONFIDENCE_BY_QUALITY[result.quality.overall],
    disclaimer: WELLNESS_DISCLAIMER,
  };
}

function observe(label: VitalMeasure, measured: string, finding: VitalFinding | undefined, copy: VitalsCopy): AiObservation {
  const source = finding?.source === 'DEVICE_ENTERED' ? copy.sourceDevice : copy.sourceCamera;
  const status = finding ? copy.status[finding.status] : '';
  return {
    label,
    value: status ? `${measured} (${source}): ${status}` : `${measured} (${source})`,
    ...(finding ? { severity: finding.riskLevel } : {}),
  };
}
