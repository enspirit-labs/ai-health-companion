import {
  CHAT_SYSTEM_GUARDRAIL,
  CRISIS_SAFETY_RULES,
  PREVIOUS_CRISIS_SAFETY_RULES,
} from '@aidoctor/shared';

import { composeSystemPrompt } from './compose-system-prompt';

function occurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

describe('composeSystemPrompt', () => {
  it('prepends the guardrail and crisis rules when the template omits them', () => {
    const prompt = composeSystemPrompt('You are a friendly sleep coach.');

    expect(prompt).toBe(
      `${CHAT_SYSTEM_GUARDRAIL}\n\n${CRISIS_SAFETY_RULES}\n\nYou are a friendly sleep coach.`,
    );
  });

  it('does not duplicate the guardrail when the template already includes it', () => {
    const prompt = composeSystemPrompt(
      `${CHAT_SYSTEM_GUARDRAIL}\n\nYou are a friendly sleep coach.`,
    );

    expect(occurrences(prompt, CHAT_SYSTEM_GUARDRAIL)).toBe(1);
    expect(occurrences(prompt, CRISIS_SAFETY_RULES)).toBe(1);
    expect(prompt.endsWith('You are a friendly sleep coach.')).toBe(true);
  });

  it('does not duplicate the crisis rules when the template already includes them', () => {
    const prompt = composeSystemPrompt(`Be brief. ${CRISIS_SAFETY_RULES}`);

    expect(occurrences(prompt, CRISIS_SAFETY_RULES)).toBe(1);
    expect(
      prompt.startsWith(`${CHAT_SYSTEM_GUARDRAIL}\n\n${CRISIS_SAFETY_RULES}`),
    ).toBe(true);
  });

  // Older admin-edited templates embed the earlier wording verbatim; without
  // stripping it the model would see two sets of helpline numbers.
  it('removes an earlier wording of the crisis rules embedded in an old template', () => {
    const earlierRules = PREVIOUS_CRISIS_SAFETY_RULES[0];
    const prompt = composeSystemPrompt(`${earlierRules}\n\nBe brief.`);

    expect(occurrences(prompt, earlierRules)).toBe(0);
    expect(occurrences(prompt, CRISIS_SAFETY_RULES)).toBe(1);
    expect(prompt.endsWith('Be brief.')).toBe(true);
  });

  it('keeps the exact earlier wording so templates saved before the change still match', () => {
    expect(PREVIOUS_CRISIS_SAFETY_RULES).toContain(
      "If the user mentions suicide, self-harm, harming someone else, or a possible medical emergency (such as chest pain, signs of a stroke, severe difficulty breathing, or an overdose), do not coach. Tell them plainly to contact local emergency services now (in the UAE: 999 for police, 998 for an ambulance; 112 or 911 elsewhere) or a crisis line, and encourage them to reach out to someone they trust right away. Keep the reply short and kind.",
    );
    expect(CRISIS_SAFETY_RULES).toContain('Tele-MANAS on 14416');
  });

  it('keeps the safety rules first even when the template body is empty', () => {
    expect(composeSystemPrompt('   ')).toBe(
      `${CHAT_SYSTEM_GUARDRAIL}\n\n${CRISIS_SAFETY_RULES}`,
    );
  });
});
