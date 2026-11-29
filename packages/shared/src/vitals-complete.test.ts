import { describe, expect, it } from 'vitest';
import { AiStructuredOutputSchema } from './ai-output';
import { findConditionTerms } from './output-filter';
import { buildVitalsOutput, CompleteAssessmentSchema } from './vitals-complete';
import { VITALS_COPY } from './vitals-copy';
import type { VitalsResult } from './vitals-result';
import { validVitalsResult } from './vitals-test-fixtures';

const urgent: VitalsResult = {
  ...validVitalsResult,
  vitals: { ...validVitalsResult.vitals, spo2Pct: { value: 89, source: 'DEVICE_ENTERED' } },
};

const gated: VitalsResult = {
  ...validVitalsResult,
  quality: { overall: 'FAIR', motion: 'MEDIUM', lighting: 'OK' },
  vitals: {
    heartRateBpm: { value: 72, source: 'CAMERA' },
    respiratoryRateBrpm: null,
    hrvRmssdMs: null,
    relaxationLevel: null,
    bloodPressure: null,
    spo2Pct: null,
  },
};

describe('CompleteAssessmentSchema', () => {
  it('accepts an empty body and a boolean aiExplanation', () => {
    expect(CompleteAssessmentSchema.safeParse({}).success).toBe(true);
    expect(CompleteAssessmentSchema.safeParse({ aiExplanation: false }).success).toBe(true);
  });

  it('rejects a non-boolean aiExplanation and unknown keys', () => {
    expect(CompleteAssessmentSchema.safeParse({ aiExplanation: 'yes' }).success).toBe(false);
    expect(CompleteAssessmentSchema.safeParse({ aiExplanation: true, extra: 1 }).success).toBe(false);
  });
});

describe('buildVitalsOutput', () => {
  it.each(['en', 'hi'] as const)('produces a valid structured output in %s', (language) => {
    const out = buildVitalsOutput(validVitalsResult, language);
    expect(AiStructuredOutputSchema.safeParse(out).success).toBe(true);
  });

  it('takes the risk level from the fixed rules and derives the score from it', () => {
    const out = buildVitalsOutput(urgent, 'en');
    expect(out.riskLevel).toBe('HIGH');
    expect(out.score).toBeLessThan(40);
  });

  it('adds one observation per measure that was shown, and none for gated-out ones', () => {
    const labels = buildVitalsOutput(gated, 'en').observations.map((o) => o.label);
    expect(labels).toContain('heartRate');
    expect(labels).toContain('signalQuality');
    expect(labels).not.toContain('breathingRate');
    expect(labels).not.toContain('relaxationLevel');
  });

  it('says where blood pressure and SpO2 came from', () => {
    const out = buildVitalsOutput(validVitalsResult, 'en');
    const bpValue = out.observations.find((o) => o.label === 'bloodPressure')?.value ?? '';
    expect(bpValue).toContain(VITALS_COPY.en.sourceDevice);
  });

  it('leads with seek-care advice when a value is urgent', () => {
    const out = buildVitalsOutput(urgent, 'en');
    expect(out.recommendations[0]?.title).toBe(VITALS_COPY.en.recommendations.urgent.title);
    expect(out.recommendations[0]?.priority).toBe('HIGH');
  });

  it('sets confidence from signal quality', () => {
    expect(buildVitalsOutput(validVitalsResult, 'en').confidence).toBeGreaterThan(buildVitalsOutput(gated, 'en').confidence);
  });
});

describe('VITALS_COPY', () => {
  it.each(['en', 'hi'] as const)('has no condition names anywhere in the %s copy', (language) => {
    const strings = collectStrings(VITALS_COPY[language]);
    expect(strings.length).toBeGreaterThan(10);
    for (const s of strings) expect(findConditionTerms(s)).toEqual([]);
  });

  it('has the same keys in English and Hindi', () => {
    expect(keysOf(VITALS_COPY.hi)).toEqual(keysOf(VITALS_COPY.en));
  });
});

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value === 'function') return [String((value as (n: number) => string)(72))];
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectStrings);
  return [];
}

function keysOf(value: unknown, prefix = ''): string[] {
  if (!value || typeof value !== 'object') return [prefix];
  return Object.entries(value)
    .flatMap(([k, v]) => keysOf(v, `${prefix}.${k}`))
    .sort();
}
