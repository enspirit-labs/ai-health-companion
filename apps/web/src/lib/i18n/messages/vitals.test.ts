import { findConditionTerms } from '@aidoctor/shared';

import { LANGUAGES } from '../language';
import { messagesFor } from '../language-provider';
import { vitalsMessages } from './vitals';

/** Every string in a message object; functions are called with sample numbers. */
function allStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value === 'function') return [String((value as (...n: number[]) => unknown)(72, 80))];
  if (value && typeof value === 'object') return Object.values(value).flatMap(allStrings);
  return [];
}

// Wellness wording only (intent 8): no condition names anywhere on
// the Vitals screens. findConditionTerms is the same Hindi-aware list the AI
// output filter uses, so this guards later copy edits in both languages.
describe('Vitals screen copy', () => {
  it.each(LANGUAGES)('names no medical condition in %s', (language) => {
    const strings = allStrings(messagesFor(vitalsMessages, language));

    expect(strings.length).toBeGreaterThan(40);
    const flagged = strings.filter((s) => findConditionTerms(s).length > 0);
    expect(flagged).toEqual([]);
  });

  it.each(LANGUAGES)('never claims to diagnose, detect or be clinical-grade in %s', (language) => {
    const text = allStrings(messagesFor(vitalsMessages, language)).join('\n');

    expect(text).not.toMatch(/\b(diagnos\w*|detect\w*|clinical[- ]grade|medical[- ]grade|irregular rhythm|arrhythmia)\b/i);
  });

  it('tells the user camera readings are not a medical measurement, in every language', () => {
    for (const language of LANGUAGES) {
      expect(messagesFor(vitalsMessages, language).results.notMedical).toBeTruthy();
    }
  });
});
