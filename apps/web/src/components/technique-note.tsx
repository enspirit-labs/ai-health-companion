'use client';

import { useId, useState } from 'react';
import { Info } from 'lucide-react';

import { useMessages } from '@/lib/i18n/language-provider';
import { techniqueMessages, type TechniqueFeature } from '@/lib/i18n/messages/technique';
import { cn } from '@/lib/utils';

export type { Technique, TechniqueFeature } from '@/lib/i18n/messages/technique';

/**
 * Plain-language "why this?" copy for each habit feature: the technique it
 * uses and where it stops helping. Needs clinician review before
 * release — wording is a first draft, not approved health copy. The English
 * copy, kept as an export for callers outside the language switch.
 */
export const TECHNIQUES = techniqueMessages.en.techniques;

/**
 * Collapsed "Why this?" disclosure naming a feature's behaviour change
 * technique and its limits.
 */
export function TechniqueNote({ feature, className }: { feature: TechniqueFeature; className?: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const m = useMessages(techniqueMessages);
  const technique = m.techniques[feature];

  return (
    <div className={cn('text-xs text-muted-foreground', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-foreground"
      >
        <Info className="size-3" aria-hidden="true" />
        {m.whyThis}
      </button>
      {open ? (
        <div id={panelId} role="note" className="mt-1.5 space-y-1 rounded-md bg-muted/50 p-2">
          <p>
            <span className="font-medium text-foreground">{m.technique}</span>
            {technique.name}
          </p>
          <p>{technique.why}</p>
          <p>
            <span className="font-medium text-foreground">{m.limits}</span>
            {technique.limits}
          </p>
        </div>
      ) : null}
    </div>
  );
}
