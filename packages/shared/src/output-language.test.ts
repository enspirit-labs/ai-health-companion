import { describe, expect, it } from 'vitest';

import { outputLanguageInstruction, parseOutputLanguage } from './output-language';

describe('parseOutputLanguage', () => {
  it('accepts the supported languages, case and space tolerant', () => {
    expect(parseOutputLanguage('hi')).toBe('hi');
    expect(parseOutputLanguage(' HI ')).toBe('hi');
    expect(parseOutputLanguage(['hi', 'en'])).toBe('hi');
  });

  it('falls back to English for anything missing or unknown', () => {
    expect(parseOutputLanguage(undefined)).toBe('en');
    expect(parseOutputLanguage('fr')).toBe('en');
    expect(parseOutputLanguage(42)).toBe('en');
  });
});

describe('outputLanguageInstruction', () => {
  it('adds nothing for English, whose prompts are already English', () => {
    expect(outputLanguageInstruction('en', 'assessment')).toBeNull();
    expect(outputLanguageInstruction(undefined, 'summary')).toBeNull();
  });

  it('asks for Hindi text but keeps labels, keys and enum values in English for assessments', () => {
    const text = outputLanguageInstruction('hi', 'assessment')!;
    expect(text).toContain('Hindi');
    expect(text).toContain('exact English label names');
    expect(text).toContain('riskLevel and priority values');
    expect(text).toContain('never name a disease');
  });

  it('asks a Hindi Pinpoint game for English and Hinglish accepted answers', () => {
    expect(outputLanguageInstruction('hi', 'pulseGame')).toContain('acceptedAnswers');
  });
});
