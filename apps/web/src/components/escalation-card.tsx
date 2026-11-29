'use client';

import { motion } from 'framer-motion';
import { Phone, TriangleAlert } from 'lucide-react';
import { containsDevanagari, type EscalationKind } from '@aidoctor/shared';

import { messagesFor } from '@/lib/i18n/language-provider';
import { escalationMessages } from '@/lib/i18n/messages/escalation';
import { cn } from '@/lib/utils';

// Headings, numbers and labels (both languages) live in escalationMessages.
// needs clinician review

/**
 * The fixed escalation message shown as an alert card:
 * the message text, plus tap-to-call links with the numbers as selectable text.
 * It sits in the thread like any assistant turn, so the conversation and the
 * composer stay usable.
 */
export function EscalationCard({
  kind,
  children,
  className,
}: {
  kind: EscalationKind;
  /** The fixed copy, rendered verbatim. */
  children: string;
  className?: string;
}) {
  // The card follows the fixed copy's own script (Hindi copy for Hindi messages,
  //), not the app's language switch.
  const hindi = containsDevanagari(children);
  const t = messagesFor(escalationMessages, hindi ? 'hi' : 'en');
  const numbers = t.numbers[kind];
  return (
    <motion.div
      role="alert"
      lang={hindi ? 'hi' : undefined}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex w-full flex-col gap-3 rounded-xl border border-destructive/30 border-l-4 border-l-destructive bg-destructive/5 p-4 text-sm text-card-foreground shadow-sm',
        className,
      )}
    >
      <div className="flex items-center gap-2 font-semibold">
        <TriangleAlert className="size-4 shrink-0 text-destructive" aria-hidden="true" />
        <span>{t.heading[kind]}</span>
      </div>
      <p className="whitespace-pre-wrap">{children}</p>
      <ul className="flex flex-wrap gap-2" aria-label={t.numbersLabel}>
        {numbers.map(({ number, label }) => (
          <li key={number}>
            <a
              href={`tel:${number}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-destructive/40 bg-background px-3 py-1 font-medium select-text text-foreground hover:bg-destructive/10 coarse:min-h-11"
            >
              <Phone className="size-3.5 shrink-0" aria-hidden="true" />
              <span>
                {number} <span className="font-normal text-muted-foreground">{label}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
