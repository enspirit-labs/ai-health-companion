'use client';

import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Elapsed time as m:ss. */
export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export interface VoiceListeningBarCopy {
  starting: string;
  listening: string;
  hearing: string;
  hint: string;
  done: string;
  cancel: string;
}

/**
 * Shown above the coach composer while voice input is on: a red
 * recording dot, what the mic is doing, elapsed time, a level cue while speech
 * is coming in, and Done / Cancel. The words themselves appear live in the
 * message box below it.
 */
export function VoiceListeningBar({
  phase,
  hearing,
  startedAt,
  copy,
  onDone,
  onCancel,
}: {
  phase: 'starting' | 'listening';
  hearing: boolean;
  startedAt: number | null;
  copy: VoiceListeningBarCopy;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  const label = phase === 'starting' ? copy.starting : hearing ? copy.hearing : copy.listening;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-destructive/30 bg-destructive/5 px-3 py-2 sm:px-4"
    >
      <span aria-hidden="true" className="relative flex size-3 shrink-0">
        {phase === 'listening' ? (
          <span className="absolute inline-flex size-full rounded-full bg-destructive opacity-60 motion-safe:animate-ping" />
        ) : null}
        <span
          className={cn('relative inline-flex size-3 rounded-full', phase === 'listening' ? 'bg-destructive' : 'bg-muted-foreground/40')}
        />
      </span>

      <div className="min-w-[12rem] flex-1">
        <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium">
          <span>{label}</span>
          {phase === 'listening' && startedAt !== null ? (
            <span className="shrink-0 tabular-nums text-muted-foreground">{formatElapsed(now - startedAt)}</span>
          ) : null}
          <span aria-hidden="true" className="flex h-5 shrink-0 items-center gap-[3px]">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={cn(
                  'w-1 rounded-full bg-destructive transition-all',
                  hearing ? 'h-5 motion-safe:animate-[voice-level_0.9s_ease-in-out_infinite]' : 'h-1.5 opacity-40',
                )}
                style={hearing ? { animationDelay: `${i * 0.15}s` } : undefined}
              />
            ))}
          </span>
        </p>
        <p className="hidden text-xs text-muted-foreground sm:block">{copy.hint}</p>
      </div>

      {/* On a narrow screen the buttons wrap under the label rather than squeezing it. */}
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          {copy.cancel}
        </Button>
        <Button type="button" size="sm" onClick={onDone}>
          {copy.done}
        </Button>
      </div>
    </div>
  );
}
