'use client';

import Link from 'next/link';
import { HeartPulse } from 'lucide-react';
import type { ReactNode } from 'react';

import { LanguageSwitch } from '@/components/language-switch';
import type { Language } from '@/lib/i18n/language';
import { useLanguage, useMessages } from '@/lib/i18n/language-provider';
import { legalMessages } from '@/lib/i18n/messages/legal';

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/** When the legal pages last changed, shown in the reader's language. */
export const LEGAL_LAST_UPDATED = '2026-10-27';

/** "27 October 2026" in English, "27 अक्तूबर 2026" in Hindi. */
export function formatLegalDate(isoDate: string, language: Language): string {
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** Shared layout for the public policy pages (/privacy, /terms). */
export function LegalPage({ title, intro, sections }: { title: string; intro: ReactNode; sections: LegalSection[] }) {
  const t = useMessages(legalMessages).page;
  const { language } = useLanguage();
  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:py-14">
      <div className="mb-8 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-medium">
          <HeartPulse className="size-5 text-primary" aria-hidden="true" />
          AI Health Companion
        </Link>
        <LanguageSwitch />
      </div>
      <article className="space-y-8">
        <header className="space-y-3">
          <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">{title}</h1>
          <p className="text-sm text-muted-foreground">{t.lastUpdated(formatLegalDate(LEGAL_LAST_UPDATED, language))}</p>
          <div className="space-y-3 text-muted-foreground">{intro}</div>
        </header>

        <nav aria-label={t.onThisPage} className="rounded-lg border bg-card p-4">
          <p className="mb-2 text-sm font-medium">{t.onThisPage}</p>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}-heading`} className="underline underline-offset-2 hover:text-primary">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {sections.map((s) => (
          <section key={s.id} aria-labelledby={`${s.id}-heading`} className="space-y-3">
            <h2 id={`${s.id}-heading`} className="scroll-mt-6 text-xl font-medium">
              {s.title}
            </h2>
            <div className="space-y-3 leading-relaxed text-muted-foreground [&_a]:underline [&_a]:underline-offset-2 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
              {s.body}
            </div>
          </section>
        ))}
      </article>
    </main>
  );
}

/** Contact sentence: a mailto link only when an address is configured. */
export function ContactLine() {
  const t = useMessages(legalMessages).page;
  const email = process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL?.trim();
  if (email) return t.contactWithEmail(email);
  return <p>{t.contactNoEmail}</p>;
}

/** A policy page's content in the current language (sections in the English order, then Contact). */
export function LocalizedLegalPage({ page }: { page: 'privacy' | 'terms' }) {
  const t = useMessages(legalMessages)[page];
  const ids = Object.keys(legalMessages.en[page].sections) as (keyof typeof t.sections)[];
  const sections: LegalSection[] = [
    ...ids.map((id) => {
      const section = t.sections[id] as { title: string; body: () => ReactNode };
      return { id: String(id), title: section.title, body: section.body() };
    }),
    { id: 'contact', title: t.contactTitle, body: <ContactLine /> },
  ];
  return <LegalPage title={t.title} intro={<p>{t.intro}</p>} sections={sections} />;
}
