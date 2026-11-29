'use client';

import { useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useLanguage, useMessages } from '@/lib/i18n/language-provider';
import { chatMessages } from '@/lib/i18n/messages/chat';
import { isSpeechSynthesisSupported, speak, stopSpeaking } from '@/lib/voice/speak';

/**
 * "Read aloud" for one message. Toggles to "Stop" while that message
 * is being read; starting another message stops this one. Renders nothing in a
 * browser without speech synthesis.
 */
export function ReadAloudButton({ text }: { text: string }) {
  // Read after mount only, so the server render and the first client render agree.
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const speakingRef = useRef(false);
  const { language } = useLanguage();
  const m = useMessages(chatMessages);

  useEffect(() => {
    setSupported(isSpeechSynthesisSupported());
    return () => {
      if (speakingRef.current) stopSpeaking();
    };
  }, []);

  if (!supported) return null;

  async function handleClick() {
    if (speakingRef.current) {
      stopSpeaking();
      return;
    }
    speakingRef.current = true;
    setSpeaking(true);
    await speak(text, language);
    speakingRef.current = false;
    setSpeaking(false);
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleClick}
      className="h-7 gap-1 px-2 text-xs text-muted-foreground"
    >
      {speaking ? <Square className="size-3.5" aria-hidden="true" /> : <Volume2 className="size-3.5" aria-hidden="true" />}
      {speaking ? m.stopReading : m.readAloud}
    </Button>
  );
}
