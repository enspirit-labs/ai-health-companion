import { clientFetch } from './client-fetch';
import { clearSavedLanguage } from '@/lib/i18n/test-utils';
import { LANGUAGE_STORAGE_KEY } from '@/lib/i18n/language';

describe('clientFetch', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockResolvedValue({ ok: true, json: () => Promise.resolve({ ok: 1 }) });
    global.fetch = fetchMock as unknown as typeof fetch;
  });
  afterEach(() => {
    clearSavedLanguage();
    fetchMock.mockReset();
  });

  const sentHeaders = () => fetchMock.mock.calls[0][1].headers as Record<string, string>;

  it('sends the saved display language so the AI writes in it', async () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'hi');
    await clientFetch('/api/proxy/dashboard/summary');
    expect(sentHeaders()['x-app-language']).toBe('hi');
  });

  it('sends English when nothing is saved', async () => {
    await clientFetch('/api/proxy/dashboard/summary');
    expect(sentHeaders()['x-app-language']).toBe('en');
    expect(sentHeaders()['Content-Type']).toBe('application/json');
  });
});
