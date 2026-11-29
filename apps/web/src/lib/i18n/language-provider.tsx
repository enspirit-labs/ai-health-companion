'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { DEFAULT_LANGUAGE, LANGUAGE_CONFIG, readStoredLanguage, storeLanguage, type Language } from './language';

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
}

// Outside the provider (most unit tests) the app is English and the switch is inert.
const LanguageContext = createContext<LanguageContextValue>({
  language: DEFAULT_LANGUAGE,
  setLanguage: () => {},
});

// True once the saved language has been read on this page load. Speech that
// starts on its own (camera guidance) waits for it, so the first spoken cue
// after a reload is in the saved language rather than the English default
// Outside a provider (unit tests) there is nothing to wait for.
let languageResolved = true;

/** Whether the saved display language has been applied yet on this page load. */
export function isLanguageResolved(): boolean {
  return languageResolved;
}

/**
 * Holds the display language for the whole app and keeps `<html lang dir>` in
 * step with it. Starts in English on the server and the first client render,
 * then switches to the saved choice, so server and client markup always agree.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    languageResolved = false;
    return DEFAULT_LANGUAGE;
  });

  useEffect(() => {
    setLanguageState(readStoredLanguage());
    languageResolved = true;
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = LANGUAGE_CONFIG[language].dir;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    storeLanguage(next);
    setLanguageState(next);
  }, []);

  const value = useMemo(() => ({ language, setLanguage }), [language, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

/**
 * One screen's strings. English is required and is the fallback; every other
 * language is optional, so a new language can be filled in screen by screen
 * while it is not yet offered. messages.test.ts fails if an offered language is
 * missing any screen or string.
 */
export type Messages<T> = { [DEFAULT_LANGUAGE]: T } & Partial<Record<Exclude<Language, typeof DEFAULT_LANGUAGE>, T>>;

export function messagesFor<T>(messages: Messages<T>, language: Language): T {
  return (messages as Partial<Record<Language, T>>)[language] ?? messages[DEFAULT_LANGUAGE];
}

/** The strings for the current language, falling back to English. */
export function useMessages<T>(messages: Messages<T>): T {
  return messagesFor(messages, useLanguage().language);
}
