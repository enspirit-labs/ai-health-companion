/**
 * The language the AI writes user-facing text in. The web app
 * sends the user's display language with each request in a header; the API
 * passes it to the AI provider, which adds the matching instruction to the
 * system prompt. Adding a language: add its code here and its instructions
 * below, plus condition terms and medication patterns for the output filter.
 */

export const OUTPUT_LANGUAGES = ['en', 'hi'] as const;
export type OutputLanguage = (typeof OUTPUT_LANGUAGES)[number];

export const DEFAULT_OUTPUT_LANGUAGE: OutputLanguage = 'en';

/** Request header carrying the display language from the web app. */
export const OUTPUT_LANGUAGE_HEADER = 'x-app-language';

/** The language from a header value; anything missing or unknown is English. */
export function parseOutputLanguage(value: unknown): OutputLanguage {
  const candidate = Array.isArray(value) ? value[0] : value;
  return typeof candidate === 'string' && (OUTPUT_LANGUAGES as readonly string[]).includes(candidate.trim().toLowerCase())
    ? (candidate.trim().toLowerCase() as OutputLanguage)
    : DEFAULT_OUTPUT_LANGUAGE;
}

export type OutputSurface = 'assessment' | 'summary' | 'pulseGame';

const HINDI_STYLE =
  'Write in simple, everyday Hindi in Devanagari script, as spoken in North India, using the polite आप form. Keep common English loanwords people actually use (स्कोर, रिपोर्ट, स्क्रीन, वॉक) and write numbers as digits. The wellness-only rules apply exactly as in English: never name a disease or medical condition, never say what condition someone might have, never give medication or dosing advice.';

const INSTRUCTIONS: Record<Exclude<OutputLanguage, 'en'>, Record<OutputSurface, string>> = {
  hi: {
    assessment: `Output language: Hindi. Write every free-text value for the user in Hindi: each observation's value, each recommendation's title and detail, and the disclaimer. Do NOT translate anything else: JSON keys, each observation's label (use the exact English label names you were given), the riskLevel and priority values, and numbers stay exactly as specified. ${HINDI_STYLE}`,
    summary: `Output language: Hindi. Write the summary in Hindi. ${HINDI_STYLE}`,
    pulseGame: `Output language: Hindi. Write the theme and every clue in Hindi (Devanagari), using everyday words familiar across India. Also fill acceptedAnswers with 2 to 4 other correct ways to name the theme: its English translation and a romanised Hindi (Hinglish) version, plus a close Hindi synonym if there is one, so a player who types the answer in English or Hinglish is still recognised. ${HINDI_STYLE}`,
  },
};

/** The instruction to append to a system prompt, or null for English (the prompts are already in English). */
export function outputLanguageInstruction(language: OutputLanguage | undefined, surface: OutputSurface): string | null {
  if (!language || language === 'en') return null;
  return INSTRUCTIONS[language][surface];
}
