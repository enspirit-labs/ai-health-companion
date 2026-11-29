export const VITALS_AGE_BANDS = ['18-29', '30-39', '40-49', '50-59', '60+'] as const;
export type VitalsAgeBand = (typeof VITALS_AGE_BANDS)[number];

/**
 * The age band for an age from the health profile, used to prefill the Vitals
 * pre-scan question. Null when there is no usable age (skipped, or under 18,
 * which the app does not allow), so the question defaults to "Prefer not to say".
 */
export function ageBandForAge(age: number | null | undefined): VitalsAgeBand | null {
  if (age === null || age === undefined || !Number.isFinite(age) || age < 18) return null;
  if (age < 30) return '18-29';
  if (age < 40) return '30-39';
  if (age < 50) return '40-49';
  if (age < 60) return '50-59';
  return '60+';
}

/**
 * Rough resting RMSSD reference (ms) per age band. RMSSD falls with age, so the
 * same value means more in an older person. These are approximate published
 * short-term norms (e.g. Nunan et al., 2010; Shaffer & Ginsberg, 2017), used
 * only for a beta wellness indicator — not a clinical reference.
 */
export const RMSSD_REFERENCE_MS: Record<VitalsAgeBand, number> = {
  '18-29': 42,
  '30-39': 35,
  '40-49': 29,
  '50-59': 24,
  '60+': 20,
};

export type RelaxationLevel = 1 | 2 | 3 | 4 | 5;

/**
 * Relaxation level 1 (low) to 5 (high), beta, from RMSSD relative to the
 * age-band reference. A trend to watch over time, not a health verdict.
 */
export function relaxationLevel(rmssdMs: number, ageBand: VitalsAgeBand): RelaxationLevel {
  const ratio = rmssdMs / RMSSD_REFERENCE_MS[ageBand];
  if (ratio < 0.5) return 1;
  if (ratio < 0.8) return 2;
  if (ratio < 1.2) return 3;
  if (ratio < 1.6) return 4;
  return 5;
}
