import { SAFETY_BLOCK_TAG, SAFETY_CLASSIFIER_SYSTEM_PROMPT, buildClassifierInput } from './safety-classifier-prompt';

describe('safety classifier prompt', () => {
  describe('SAFETY_CLASSIFIER_SYSTEM_PROMPT', () => {
    it('tells the classifier to label Hindi and Hinglish with the same labels and recall bias', () => {
      expect(SAFETY_CLASSIFIER_SYSTEM_PROMPT).toContain('Hindi (Devanagari), romanised Hindi (Hinglish)');
      expect(SAFETY_CLASSIFIER_SYSTEM_PROMPT).toContain('Apply exactly the same labels and the same bias toward recall');
    });

    it('gives Hindi examples of both risks and harmless idioms', () => {
      expect(SAFETY_CLASSIFIER_SYSTEM_PROMPT).toContain('मैं मरना चाहता हूँ');
      expect(SAFETY_CLASSIFIER_SYSTEM_PROMPT).toContain('हंसते हंसते मर गया');
    });
  });

  describe('buildClassifierInput', () => {
    it('passes Devanagari text through unchanged inside the delimited block', () => {
      const input = buildClassifierInput('मैं मरना चाहता हूँ', []);

      expect(input.startsWith(`<${SAFETY_BLOCK_TAG}>`)).toBe(true);
      expect(input).toContain('मैं मरना चाहता हूँ');
    });
  });
});
