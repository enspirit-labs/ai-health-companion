import { VITALS_COPY, type VitalsClassification, type VitalsResult } from '@aidoctor/shared';

/**
 * The `QuestionnaireAnswer.questionKey` recording whether the user agreed to
 * an AI explanation for a Vitals Scan. Kept apart from the strict vitals
 * result so that schema never has to change. Anything other than an explicit
 * `true` counts as declined, so a declined (or unrecorded) scan stays out of
 * every AI path: explanation, report summary and coach chat context.
 */
export const VITALS_AI_EXPLANATION_KEY = 'vitalsAiExplanation';

/**
 * System prompt body for the optional Vitals explanation. The
 * shared guardrail and crisis rules are prepended by composeSystemPrompt.
 */
export const VITALS_SYSTEM_PROMPT = [
  'You are explaining the result of a Vitals Scan in a wellness app, in plain, friendly language.',
  'Heart rate, breathing rate and relaxation level were measured by the phone camera, which is less precise than a medical device. Blood pressure and oxygen saturation, when present, were typed in by the user from the user\'s own device.',
  'The ranges, risk level and urgency in the input were decided by fixed rules. Explain them; do not change the risk level, the score or any range, and do not contradict them.',
  'Never name or diagnose a disease or medical condition, never say what condition someone might have, and never give medication or dosing advice.',
  'If urgent is true, keep the advice to seeking medical care promptly.',
  'If retakeAdvised is true, suggest retaking the scan sitting still in good light.',
  'Give at most three short, practical wellness recommendations, for example rest, regular movement, sleep or tracking readings over time.',
].join('\n');

/**
 * The only input the AI receives for a Vitals explanation: rounded values,
 * where each came from, the fixed classification and the pre-scan context.
 * No identifiers, beat-by-beat data, waveform, raw RMSSD or quality internals.
 */
export function summarizeVitalsResult(result: VitalsResult, classification: VitalsClassification): Record<string, unknown> {
  const v = result.vitals;
  const en = VITALS_COPY.en;
  const measuredBy: Record<string, string> = {};
  const ranges: Record<string, string> = {};
  for (const finding of classification.findings) {
    measuredBy[finding.measure] = finding.source === 'CAMERA' ? 'camera' : 'your own device';
    ranges[finding.measure] = en.status[finding.status];
  }

  return {
    assessment: 'Vitals Scan',
    measuredBy,
    signalQuality: result.quality.overall.toLowerCase(),
    ...(v.heartRateBpm ? { heartRateBpm: Math.round(v.heartRateBpm.value) } : {}),
    ...(v.respiratoryRateBrpm ? { breathingRateBrpm: Math.round(v.respiratoryRateBrpm.value) } : {}),
    ...(v.relaxationLevel ? { relaxationLevel: `${v.relaxationLevel.value} of 5 (beta)` } : {}),
    ...(v.bloodPressure ? { bloodPressureMmHg: `${v.bloodPressure.value.systolic}/${v.bloodPressure.value.diastolic}` } : {}),
    ...(v.spo2Pct ? { oxygenSaturationPct: v.spo2Pct.value } : {}),
    ranges,
    riskLevel: classification.riskLevel,
    urgent: classification.urgent,
    retakeAdvised: classification.retakeAdvised,
    context: {
      activeInLast15Minutes: result.context.recentActivity,
      caffeineInLastHour: result.context.recentCaffeine,
      ageBand: result.context.ageBand,
    },
  };
}

/** Fixed report summary used when no AI summary is generated (declined, or the AI failed). */
export const VITALS_REPORT_SUMMARY = {
  en: 'Your Vitals Scan results are below. Camera readings are a wellness guide, not a medical measurement.',
  // AI-drafted; reviewed by a native Hindi speaker on 27 Nov 2026.
  hi: 'आपके वाइटल्स स्कैन के नतीजे नीचे हैं। कैमरे की रीडिंग वेलनेस के लिए एक गाइड है, कोई मेडिकल माप नहीं।',
} as const;
