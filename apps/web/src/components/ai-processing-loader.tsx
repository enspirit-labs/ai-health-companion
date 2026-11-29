'use client';

import { useEffect, useState } from 'react';

import { HeartbeatIcon } from '@/components/heartbeat-icon';
import { useMessages } from '@/lib/i18n/language-provider';
import { questionnaireMessages } from '@/lib/i18n/messages/questionnaire';
import { cn } from '@/lib/utils';

const MESSAGE_INTERVAL_MS = 2200;

/**
 * Takes over the screen while the AI scores a just-completed assessment —
 * previously the page just sat static with a disabled button relabeled
 * "Analyzing…", which read as stuck rather than working. The heart/ECG icon
 * mirrors the landing page's mark (same static heart, same animated trace)
 * but without the sonar pulse-rings, and the caption rotates through
 * messages instead of sitting on one static line, so it reads as live
 * progress rather than a frozen screen.
 */
export function AiProcessingLoader({ className }: { className?: string }) {
  const m = useMessages(questionnaireMessages);
  const loadingMessages = m.processingMessages;
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setMessageIndex((i) => (i + 1) % loadingMessages.length);
    }, MESSAGE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [loadingMessages.length]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center', className)}
    >
      <HeartbeatIcon className="size-20 drop-shadow-lg" />
      <p key={messageIndex} className="animate-in fade-in text-sm text-muted-foreground duration-500">
        {loadingMessages[messageIndex % loadingMessages.length]}
      </p>
      <span className="sr-only">{m.processingScreenReader}</span>
    </div>
  );
}
