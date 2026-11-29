import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';

import { LanguageSwitch } from '@/components/language-switch';
import { AVAILABLE_LANGUAGES, LANGUAGE_CONFIG, LANGUAGE_STORAGE_KEY, readStoredLanguage, storeLanguage } from './language';
import { LanguageProvider, messagesFor, useLanguage, useMessages, type Messages } from './language-provider';
import { clearSavedLanguage } from './test-utils';

const wrapper = ({ children }: { children: ReactNode }) => <LanguageProvider>{children}</LanguageProvider>;

afterEach(() => {
  clearSavedLanguage();
  jest.restoreAllMocks();
  document.documentElement.lang = 'en';
});

describe('language storage', () => {
  it('defaults to English when nothing is saved', () => {
    expect(readStoredLanguage()).toBe('en');
  });

  it('returns the saved language', () => {
    storeLanguage('hi');
    expect(readStoredLanguage()).toBe('hi');
  });

  it('ignores a saved value that is not an offered language', () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'xx');
    expect(readStoredLanguage()).toBe('en');
  });

  it('falls back to English, and saving does not throw, when storage is blocked', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    expect(readStoredLanguage()).toBe('en');
    expect(() => storeLanguage('hi')).not.toThrow();
  });
});

describe('language config', () => {
  it('offers English and Hindi, each named in its own script with a speech tag', () => {
    expect(AVAILABLE_LANGUAGES).toEqual(['en', 'hi']);
    expect(LANGUAGE_CONFIG.hi).toMatchObject({ nativeName: 'हिन्दी', speechTag: 'hi-IN', script: 'Deva' });
    expect(LANGUAGE_CONFIG.en).toMatchObject({ nativeName: 'English', speechTag: 'en-IN', script: 'Latn' });
  });
});

describe('LanguageProvider', () => {
  it('is English outside the provider, so screens render as before', () => {
    const { result } = renderHook(() => useLanguage());
    expect(result.current.language).toBe('en');
  });

  it('starts in English and then switches to the saved language, setting <html lang>', async () => {
    storeLanguage('hi');
    const { result } = renderHook(() => useLanguage(), { wrapper });

    await act(async () => {});

    expect(result.current.language).toBe('hi');
    expect(document.documentElement.lang).toBe('hi');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('saves a new choice so it is remembered on this device', async () => {
    const { result } = renderHook(() => useLanguage(), { wrapper });

    act(() => result.current.setLanguage('hi'));

    expect(result.current.language).toBe('hi');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('hi');
    expect(document.documentElement.lang).toBe('hi');
  });
});

describe('useMessages', () => {
  const greeting: Messages<{ hello: string }> = { en: { hello: 'Hello' }, hi: { hello: 'नमस्ते' } };

  it('returns the strings for the current language', async () => {
    storeLanguage('hi');
    const { result } = renderHook(() => useMessages(greeting), { wrapper });
    await act(async () => {});
    expect(result.current.hello).toBe('नमस्ते');
  });

  it('falls back to English for a language a screen has not been translated into yet', () => {
    const englishOnly: Messages<{ hello: string }> = { en: { hello: 'Hello' } };
    expect(messagesFor(englishOnly, 'hi').hello).toBe('Hello');
  });
});

describe('LanguageSwitch', () => {
  it('shows each language in its own script and marks the current one', async () => {
    render(<LanguageSwitch />, { wrapper });

    const group = screen.getByRole('group', { name: 'Language / भाषा' });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'हिन्दी' })).toHaveAttribute('lang', 'hi');
  });

  it('switches and remembers the language when an option is chosen', async () => {
    render(<LanguageSwitch />, { wrapper });

    await userEvent.click(screen.getByRole('button', { name: 'हिन्दी' }));

    expect(screen.getByRole('button', { name: 'हिन्दी' })).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('hi');
  });
});

describe('isLanguageResolved', () => {
  it('is resolved outside a provider, and again once the provider has read the saved language', async () => {
    const { isLanguageResolved } = await import('./language-provider');
    expect(isLanguageResolved()).toBe(true);

    storeLanguage('hi');
    renderHook(() => useLanguage(), { wrapper });
    await act(async () => {});

    expect(isLanguageResolved()).toBe(true);
  });
});
