'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { LANGUAGE_CONFIG, type Language } from '@/lib/i18n/language';

/**
 * Voice input for the coach composer (reworked in), on the
 * browser's own speech recognition. No audio reaches our servers: the browser
 * turns speech into text (Chrome via Google, Safari via Apple) and the text
 * lands in the message box for the user to check, edit and send. Nothing is
 * ever sent automatically.
 *
 * It keeps listening until the user stops it, a long silence, or a time limit.
 * Browsers end a recognition session on their own (after a pause, or about a
 * minute), so the hook quietly starts a new one and carries on from the words
 * already heard.
 */

/** The mic listens in the app's display language. */
export type VoiceLanguage = Language;

/** BCP 47 tag the recognizer listens for, from the language's config. */
export function recognitionLang(language: VoiceLanguage): string {
  return LANGUAGE_CONFIG[language].speechTag;
}

/**
 * idle: not listening. starting: asked the browser, waiting for it to open the
 * mic (the permission prompt may be showing). listening: the mic is open.
 */
export type SpeechInputStatus = 'idle' | 'starting' | 'listening' | 'error';

/** The browser's error codes, collapsed into what the user can act on. */
export type SpeechInputError = 'blocked' | 'no-speech' | 'network' | 'unavailable';

/** Stop after this long with no new words. */
export const SILENCE_TIMEOUT_MS = 8_000;
/** Never listen longer than this in one go. */
export const MAX_LISTEN_MS = 120_000;
/** "Hearing you" fades this long after the last recognised words. */
const HEARING_HOLD_MS = 1_200;
/** A runaway restart loop (a browser that ends immediately every time) gives up after this many. */
const MAX_RESTARTS = 30;

// The Web Speech recognition API is not in TypeScript's DOM lib; this is the
// small part of it used here.
interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: RecognitionAlternative;
}
interface RecognitionResultEvent {
  readonly resultIndex: number;
  readonly results: { readonly length: number; [index: number]: RecognitionResult };
}
interface RecognitionErrorEvent {
  readonly error: string;
}
export interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart?: (() => void) | null;
  onspeechstart?: (() => void) | null;
  onspeechend?: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionConstructor = new () => Recognition;

/** The recognizer class, standard or WebKit-prefixed; null where there is none (Firefox). */
export function getRecognitionConstructor(): RecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function toSpeechInputError(code: string): SpeechInputError {
  if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') return 'blocked';
  if (code === 'no-speech') return 'no-speech';
  if (code === 'network') return 'network';
  return 'unavailable';
}

const tidy = (text: string) => text.replace(/\s+/g, ' ').trim();

/**
 * Everything one recognition session has heard, rebuilt from all its results
 * on every update rather than appended to, so a result the browser re-sends is
 * never counted twice. Chrome on Android re-sends earlier text as part of a
 * later result ("I slept", "I slept badly"); a result that repeats the one
 * before it replaces it instead of being added after it.
 */
export function sessionTranscript(results: RecognitionResultEvent['results']): string {
  const parts: string[] = [];
  for (let i = 0; i < results.length; i++) {
    const text = tidy(results[i]?.[0]?.transcript ?? '');
    if (!text) continue;
    const previous = parts[parts.length - 1];
    if (previous !== undefined && text.toLowerCase().startsWith(previous.toLowerCase())) {
      parts[parts.length - 1] = text;
    } else if (previous !== undefined && previous.toLowerCase().startsWith(text.toLowerCase())) {
      // A shorter copy of what is already there: nothing new.
      continue;
    } else {
      parts.push(text);
    }
  }
  return parts.join(' ');
}

export interface SpeechInput {
  /** False until mounted, and in browsers without recognition: hide the mic then. */
  supported: boolean;
  status: SpeechInputStatus;
  /** True while speech is coming in, for a "hearing you" cue. */
  hearing: boolean;
  /** When the current listening started (ms since epoch), for an elapsed-time display. */
  startedAt: number | null;
  error: SpeechInputError | null;
  /** Asks for the microphone (the browser prompts on first use) and starts listening. */
  start: () => void;
  /** Stops listening; the words already heard are kept and any last ones still arrive. */
  stop: () => void;
  /** Stops listening and ignores anything more the browser sends (after send, cancel, or typing). */
  cancel: () => void;
  /** Clears a shown error, e.g. once the user has moved on and sent a typed message. */
  clearError: () => void;
}

/**
 * @param onTranscript called with everything heard since `start`, growing as
 *   the user speaks (interim words included), so the caller can show it live.
 */
export function useSpeechInput({
  language,
  onTranscript,
}: {
  language: VoiceLanguage;
  onTranscript: (text: string) => void;
}): SpeechInput {
  // Read after mount only, so the server render and the first client render agree.
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState<SpeechInputStatus>('idle');
  const [hearing, setHearing] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [error, setError] = useState<SpeechInputError | null>(null);

  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  // One listening run, which may span several browser recognition sessions.
  const run = useRef<{
    recognition: Recognition | null;
    /** The user (or a timeout) asked to stop: don't start another session. */
    stopping: boolean;
    /** Results are ignored from now on. */
    discarded: boolean;
    /** Words from earlier sessions in this run. */
    carried: string;
    /** Words from the current session. */
    current: string;
    restarts: number;
    silenceTimer: ReturnType<typeof setTimeout> | null;
    maxTimer: ReturnType<typeof setTimeout> | null;
    hearingTimer: ReturnType<typeof setTimeout> | null;
  } | null>(null);

  const clearTimers = useCallback(() => {
    const r = run.current;
    if (!r) return;
    for (const t of [r.silenceTimer, r.maxTimer, r.hearingTimer]) if (t) clearTimeout(t);
    r.silenceTimer = r.maxTimer = r.hearingTimer = null;
  }, []);

  const heardText = () => {
    const r = run.current;
    return r ? tidy(`${r.carried} ${r.current}`) : '';
  };

  /** Ends the run once the browser has closed its session. */
  const finish = useCallback(
    (nextError: SpeechInputError | null) => {
      clearTimers();
      run.current = null;
      setHearing(false);
      setStartedAt(null);
      setError(nextError);
      setStatus(nextError ? 'error' : 'idle');
    },
    [clearTimers],
  );

  const stop = useCallback(() => {
    const r = run.current;
    if (!r) return;
    r.stopping = true;
    clearTimers();
    setHearing(false);
    if (r.recognition) r.recognition.stop();
    else finish(null);
  }, [clearTimers, finish]);

  const cancel = useCallback(() => {
    const r = run.current;
    if (!r) return;
    r.stopping = true;
    r.discarded = true;
    const recognition = r.recognition;
    finish(null);
    recognition?.abort();
  }, [finish]);

  const armSilenceTimer = useCallback(() => {
    const r = run.current;
    if (!r) return;
    if (r.silenceTimer) clearTimeout(r.silenceTimer);
    r.silenceTimer = setTimeout(() => {
      const current = run.current;
      if (!current) return;
      // Nothing at all heard: say so. Otherwise just stop and keep the words.
      if (!heardText()) {
        current.stopping = true;
        current.discarded = true;
        const recognition = current.recognition;
        finish('no-speech');
        recognition?.abort();
      } else {
        stop();
      }
    }, SILENCE_TIMEOUT_MS);
  }, [finish, stop]);

  const openSession = useCallback(() => {
    const r = run.current;
    const Ctor = getRecognitionConstructor();
    if (!r || !Ctor) return;
    const recognition = new Ctor();
    recognition.lang = recognitionLang(language);
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      if (run.current !== r || r.discarded) return;
      setStatus('listening');
      // The silence clock starts once the mic is open, not while a permission prompt is showing.
      if (!r.silenceTimer && !r.stopping) armSilenceTimer();
    };
    recognition.onspeechstart = () => {
      if (run.current === r && !r.discarded) setHearing(true);
    };
    recognition.onresult = (event) => {
      if (run.current !== r || r.discarded) return;
      // Some browsers skip onstart; words arriving means the mic is open.
      setStatus('listening');
      r.current = sessionTranscript(event.results);
      onTranscriptRef.current(heardText());
      setHearing(true);
      if (r.hearingTimer) clearTimeout(r.hearingTimer);
      r.hearingTimer = setTimeout(() => setHearing(false), HEARING_HOLD_MS);
      if (!r.stopping) armSilenceTimer();
    };
    recognition.onerror = (event) => {
      if (run.current !== r || r.discarded) return;
      // "aborted" is our own abort; "no-speech" during a run just means a
      // pause, which the silence timer handles.
      if (event.error === 'aborted' || event.error === 'no-speech') return;
      r.stopping = true;
      r.discarded = true;
      finish(toSpeechInputError(event.error));
    };
    recognition.onend = () => {
      if (run.current !== r) return;
      r.recognition = null;
      if (r.stopping || r.discarded) {
        finish(null);
        return;
      }
      // The browser closed the session by itself: carry the words over and open a new one.
      r.carried = heardText();
      r.current = '';
      r.restarts += 1;
      if (r.restarts > MAX_RESTARTS) {
        finish(null);
        return;
      }
      openSession();
    };

    r.recognition = recognition;
    try {
      recognition.start();
    } catch {
      // start throws if the browser is already capturing.
      r.recognition = null;
      r.stopping = true;
      r.discarded = true;
      finish('unavailable');
    }
  }, [armSilenceTimer, finish, language]);

  const start = useCallback(() => {
    if (!getRecognitionConstructor() || run.current) return;
    run.current = {
      recognition: null,
      stopping: false,
      discarded: false,
      carried: '',
      current: '',
      restarts: 0,
      silenceTimer: null,
      maxTimer: null,
      hearingTimer: null,
    };
    setError(null);
    setHearing(false);
    setStartedAt(Date.now());
    setStatus('starting');
    run.current.maxTimer = setTimeout(stop, MAX_LISTEN_MS);
    openSession();
  }, [openSession, stop]);

  useEffect(() => {
    setSupported(getRecognitionConstructor() !== null);
    return () => {
      // Leaving the page must release the microphone.
      const r = run.current;
      if (!r) return;
      r.stopping = true;
      r.discarded = true;
      for (const t of [r.silenceTimer, r.maxTimer, r.hearingTimer]) if (t) clearTimeout(t);
      r.recognition?.abort();
      run.current = null;
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    setStatus((current) => (current === 'error' ? 'idle' : current));
  }, []);

  return { supported, status, hearing, startedAt, error, start, stop, cancel, clearError };
}
