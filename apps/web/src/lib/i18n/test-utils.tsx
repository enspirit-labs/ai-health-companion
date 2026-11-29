import { act, render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';

import { LANGUAGE_STORAGE_KEY, type Language } from './language';
import { LanguageProvider } from './language-provider';

/**
 * Renders `ui` inside the real LanguageProvider with `language` saved in this
 * browser, the same way a returning user would see it. The provider switches
 * after mount, so the render is wrapped in act to let that settle.
 */
export async function renderInLanguage(ui: ReactElement, language: Language): Promise<RenderResult> {
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  let result!: RenderResult;
  await act(async () => {
    result = render(<LanguageProvider>{ui}</LanguageProvider>);
  });
  return result;
}

/** Clears the saved language; call in afterEach of suites that use renderInLanguage. */
export function clearSavedLanguage(): void {
  window.localStorage.removeItem(LANGUAGE_STORAGE_KEY);
}
