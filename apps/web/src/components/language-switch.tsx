'use client';

import { AVAILABLE_LANGUAGES, LANGUAGE_CONFIG, type Language } from '@/lib/i18n/language';
import { useLanguage } from '@/lib/i18n/language-provider';
import { cn } from '@/lib/utils';

/** Up to this many languages show as side-by-side buttons; more become a dropdown. */
const MAX_BUTTONS = 3;

/**
 * The language switch. Each option is written in its own language
 * and script so a reader of any of them can find it. Hidden while only one
 * language is offered.
 */
export function LanguageSwitch({ className, compact = false }: { className?: string; /** Short labels below xl, for the app header on phones and tablets. */ compact?: boolean }) {
  const { language, setLanguage } = useLanguage();
  if (AVAILABLE_LANGUAGES.length < 2) return null;

  const label = AVAILABLE_LANGUAGES.map((l) => LANGUAGE_CONFIG[l].languageWord).join(' / ');

  if (AVAILABLE_LANGUAGES.length > MAX_BUTTONS) {
    return (
      <select
        aria-label={label}
        value={language}
        onChange={(e) => setLanguage(e.target.value as Language)}
        className={cn('min-h-8 rounded-full border border-border bg-background px-3 text-xs coarse:min-h-10', className)}
      >
        {AVAILABLE_LANGUAGES.map((option) => (
          <option key={option} value={option} lang={option}>
            {LANGUAGE_CONFIG[option].nativeName}
          </option>
        ))}
      </select>
    );
  }

  return (
    <div
      role="group"
      aria-label={label}
      className={cn('inline-flex shrink-0 rounded-full border border-border bg-background p-0.5 text-xs', className)}
    >
      {AVAILABLE_LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-label={compact ? LANGUAGE_CONFIG[option].nativeName : undefined}
          aria-pressed={language === option}
          onClick={() => setLanguage(option)}
          className={cn(
            cn('min-h-8 rounded-full font-medium transition-colors coarse:min-h-10', compact ? 'px-2 xl:px-3' : 'px-3'),
            language === option ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {compact ? (
            <>
              <span className="xl:hidden">{LANGUAGE_CONFIG[option].shortName}</span>
              <span className="hidden xl:inline">{LANGUAGE_CONFIG[option].nativeName}</span>
            </>
          ) : (
            LANGUAGE_CONFIG[option].nativeName
          )}
        </button>
      ))}
    </div>
  );
}

