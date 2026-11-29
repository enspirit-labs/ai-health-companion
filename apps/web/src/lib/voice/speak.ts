import { DEFAULT_LANGUAGE, LANGUAGE_CONFIG, LANGUAGES, type Language, type LanguageConfig } from '@/lib/i18n/language';

/**
 * Read-aloud for coach replies and the crisis card, on the
 * browser's own speech engine. The voice follows the message's own script
 * first: Devanagari is read with a Hindi voice even on the English screen.
 * Latin-script text is read in the display language when that language is
 * written in Latin script (English, later Spanish), otherwise in English (so
 * Hinglish on the Hindi screen gets Indian English). The browser default is the
 * last resort.
 */

/** Characters of each non-Latin script the app supports. */
const SCRIPT_PATTERNS: Record<Exclude<LanguageConfig['script'], 'Latn'>, RegExp> = {
  Deva: /[\u0900-\u097F]/,
};

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

/** The BCP 47 tag to read `text` in, given the display language. */
export function speechLangFor(text: string, displayLanguage: Language = DEFAULT_LANGUAGE): string {
  for (const language of LANGUAGES) {
    const { script, speechTag } = LANGUAGE_CONFIG[language];
    if (script !== 'Latn' && SCRIPT_PATTERNS[script].test(text)) return speechTag;
  }
  const display = LANGUAGE_CONFIG[displayLanguage];
  return display.script === 'Latn' ? display.speechTag : LANGUAGE_CONFIG[DEFAULT_LANGUAGE].speechTag;
}

type VoiceLike = Pick<SpeechSynthesisVoice, 'lang' | 'name'>;

const normalise = (lang: string) => lang.replace('_', '-').toLowerCase();

/**
 * Best installed voice for `text`: the exact tag (e.g. hi-IN / en-IN), then any
 * voice of the same base language (Hindi; for English, en-GB before en-US as
 * closer to Indian English), else null so the browser uses its default.
 */
export function pickVoice<V extends VoiceLike>(
  voices: readonly V[],
  text: string,
  displayLanguage: Language = DEFAULT_LANGUAGE,
): V | null {
  const target = speechLangFor(text, displayLanguage).toLowerCase();
  const base = target.slice(0, 2);
  const exact = voices.find((v) => normalise(v.lang) === target);
  if (exact) return exact;
  if (base === 'en') {
    const british = voices.find((v) => normalise(v.lang) === 'en-gb');
    if (british) return british;
  }
  return voices.find((v) => normalise(v.lang).startsWith(`${base}-`) || normalise(v.lang) === base) ?? null;
}

/** Markdown bold markers are not read out. */
export function speakableText(content: string): string {
  return content.replace(/\*\*(\S(?:[^*\n]*?\S)?)\*\*/g, '$1').trim();
}

/**
 * Reads `text` aloud, stopping anything already being read. Resolves when the
 * reading ends, is cancelled, or fails, so the caller can reset its button.
 * Must be called from a user gesture (a click) on mobile browsers.
 */
export function speak(text: string, displayLanguage: Language = DEFAULT_LANGUAGE): Promise<void> {
  if (!isSpeechSynthesisSupported()) return Promise.resolve();
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(speakableText(text));
  utterance.lang = speechLangFor(text, displayLanguage);
  const voice = pickVoice(synth.getVoices(), text, displayLanguage);
  if (voice) utterance.voice = voice;
  return new Promise((resolve) => {
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    synth.speak(utterance);
  });
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) window.speechSynthesis.cancel();
}
