/**
 * The app's display languages. The choice lives in this browser
 * only: no profile field, no device-language detection. English is the default
 * everywhere, including when storage is unavailable.
 *
 * Adding a language (e.g. Spanish):
 *  1. add its code to LANGUAGES and an entry to LANGUAGE_CONFIG with
 *     `available: false`;
 *  2. add its strings to each file in ./messages (missing screens fall back to
 *     English, so this can go screen by screen);
 *  3. once every screen is translated and reviewed (messages.test.ts checks
 *     completeness for available languages) and its crisis detection is
 *     evaluated, set `available: true`.
 */

export const LANGUAGES = ['en', 'hi'] as const;
export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE = 'en' satisfies Language;

export interface LanguageConfig {
  /** The language's name in its own language and script, as shown on the switch. */
  nativeName: string;
  /** A one-or-two-character form for the compact (mobile header) switch. */
  shortName: string;
  /** The word "Language" in this language, for the switch's accessible name. */
  languageWord: string;
  /** BCP 47 tag for speech recognition and read-aloud voices. */
  speechTag: string;
  /** ISO 15924 script code; used to pick a read-aloud voice from a message's own text. */
  script: 'Latn' | 'Deva';
  dir: 'ltr' | 'rtl';
  /**
   * Offered on the switch. Hindi became available once the Hindi / Hinglish
   * crisis-detection evaluation passed; any new language needs the
   * same before it is offered.
   */
  available: boolean;
}

export const LANGUAGE_CONFIG: Record<Language, LanguageConfig> = {
  en: { nativeName: 'English', shortName: 'EN', languageWord: 'Language', speechTag: 'en-IN', script: 'Latn', dir: 'ltr', available: true },
  hi: { nativeName: 'हिन्दी', shortName: 'हि', languageWord: 'भाषा', speechTag: 'hi-IN', script: 'Deva', dir: 'ltr', available: true },
};

/** Languages offered on the switch, in display order. */
export const AVAILABLE_LANGUAGES: readonly Language[] = LANGUAGES.filter((l) => LANGUAGE_CONFIG[l].available);

export const LANGUAGE_STORAGE_KEY = 'aidoctor.language';

function isAvailableLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (AVAILABLE_LANGUAGES as readonly string[]).includes(value);
}

/** The saved choice, or English if there is none, it is not offered (any more), or storage is blocked. */
export function readStoredLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isAvailableLanguage(stored) ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

/** Saves the choice; silently does nothing where storage is blocked (private mode, policies). */
export function storeLanguage(language: Language): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // The switch still works for this visit; it just isn't remembered.
  }
}
