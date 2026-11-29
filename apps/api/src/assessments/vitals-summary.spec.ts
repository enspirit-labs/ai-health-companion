import { AiStructuredOutputSchema, classifyVitals, type VitalsResult } from '@aidoctor/shared';

import { MockAiProvider } from '../ai/providers/mock-ai.provider';
import { VITALS_SYSTEM_PROMPT, summarizeVitalsResult } from './vitals-summary';

// Synthetic values only.
const VITALS: VitalsResult = {
  measurement: { durationSec: 60, method: 'rppg-pos', effectiveFps: 29.6 },
  quality: { overall: 'FAIR', motion: 'MEDIUM', lighting: 'OK' },
  vitals: {
    heartRateBpm: { value: 71.6, source: 'CAMERA' },
    respiratoryRateBrpm: null,
    hrvRmssdMs: { value: 41, source: 'CAMERA' },
    relaxationLevel: { value: 3, source: 'CAMERA' },
    bloodPressure: { value: { systolic: 142, diastolic: 88 }, source: 'DEVICE_ENTERED' },
    spo2Pct: null,
  },
  context: { recentActivity: true, recentCaffeine: false, ageBand: '40-49' },
};

describe('summarizeVitalsResult', () => {
  const summary = summarizeVitalsResult(VITALS, classifyVitals(VITALS.vitals));

  it('gives rounded, readable values and says where each one came from', () => {
    expect(summary.heartRateBpm).toBe(72);
    expect(summary.bloodPressureMmHg).toBe('142/88');
    expect(summary.measuredBy).toEqual({ heartRate: 'camera', bloodPressure: 'your own device' });
  });

  it('leaves out measures that were not shown, and never sends the raw RMSSD', () => {
    expect(summary).not.toHaveProperty('breathingRateBrpm');
    expect(summary).not.toHaveProperty('oxygenSaturationPct');
    expect(JSON.stringify(summary)).not.toMatch(/rmssd|hrv/i);
  });

  it('includes the fixed classification for the model to explain, not to decide', () => {
    expect(summary.riskLevel).toBe('ELEVATED');
    expect(summary.urgent).toBe(false);
    expect(summary.ranges).toEqual({ heartRate: 'in the typical resting range', bloodPressure: 'above the typical resting range' });
  });

  it('turns the pre-scan context into plain words', () => {
    expect(summary.context).toEqual({ activeInLast15Minutes: true, caffeineInLastHour: false, ageBand: '40-49' });
  });
});

describe('VITALS_SYSTEM_PROMPT', () => {
  it.each([
    /never (?:name|diagnose)/i,
    /do not change.*risk level/i,
    /from the user's own device/i,
    /camera/i,
  ])('carries the instruction %s', (pattern) => {
    expect(VITALS_SYSTEM_PROMPT).toMatch(pattern);
  });
});

describe('MockAiProvider with a Vitals summary', () => {
  it('returns readable output, not a JSON dump of the input', async () => {
    const output = await new MockAiProvider().reason({
      systemPrompt: VITALS_SYSTEM_PROMPT,
      input: summarizeVitalsResult(VITALS, classifyVitals(VITALS.vitals)),
      language: 'en',
    });

    expect(AiStructuredOutputSchema.safeParse(output).success).toBe(true);
    for (const text of [...output.recommendations.flatMap((r) => [r.title, r.detail])]) {
      expect(text).not.toMatch(/[{}[\]]/);
    }
  });
});
