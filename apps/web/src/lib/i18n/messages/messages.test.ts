import { AVAILABLE_LANGUAGES, DEFAULT_LANGUAGE, type Language } from '../language';
import { ALL_MESSAGES } from './index';

/** Every leaf path in a message object, e.g. "nav./dashboard.label". Functions count as leaves. */
function leafPaths(value: unknown, prefix = ''): string[] {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.entries(value).flatMap(([key, child]) => leafPaths(child, prefix ? `${prefix}.${key}` : key));
  }
  return [prefix];
}

function leafAt(value: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], value);
}

const offered = AVAILABLE_LANGUAGES.filter((l) => l !== DEFAULT_LANGUAGE);

describe('message files', () => {
  describe.each(Object.entries(ALL_MESSAGES))('%s', (_name, messages) => {
    const english = messages[DEFAULT_LANGUAGE];
    const paths = leafPaths(english);

    it.each(offered)('is complete in %s for every English string, with the same kind of value', (language) => {
      const translated = (messages as Partial<Record<Language, unknown>>)[language];
      expect(translated).toBeDefined();
      const missing = paths.filter((path) => typeof leafAt(translated, path) !== typeof leafAt(english, path));
      expect(missing).toEqual([]);
    });

    it.each(offered)('has no %s strings left empty', (language) => {
      const translated = (messages as Partial<Record<Language, unknown>>)[language];
      const empty = paths.filter((path) => leafAt(translated, path) === '');
      expect(empty).toEqual([]);
    });

    it.each(offered)('has no extra %s strings that English lacks', (language) => {
      const translated = (messages as Partial<Record<Language, unknown>>)[language];
      expect(leafPaths(translated).filter((path) => !paths.includes(path))).toEqual([]);
    });
  });
});
