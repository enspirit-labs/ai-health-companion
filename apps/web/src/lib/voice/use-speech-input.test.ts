import { act, renderHook } from '@testing-library/react';

import {
  MAX_LISTEN_MS,
  SILENCE_TIMEOUT_MS,
  recognitionLang,
  sessionTranscript,
  toSpeechInputError,
  useSpeechInput,
  type Recognition,
} from './use-speech-input';

/** A stand-in for the browser recognizer that the test drives by hand. */
class FakeRecognition implements Recognition {
  static instances: FakeRecognition[] = [];
  lang = '';
  continuous = false;
  interimResults = false;
  maxAlternatives = 0;
  onresult: Recognition['onresult'] = null;
  onerror: Recognition['onerror'] = null;
  onend: Recognition['onend'] = null;
  onstart: Recognition['onstart'] = null;
  onspeechstart: Recognition['onspeechstart'] = null;
  onspeechend: Recognition['onspeechend'] = null;
  start = jest.fn();
  stop = jest.fn(() => this.onend?.());
  abort = jest.fn();
  constructor() {
    FakeRecognition.instances.push(this);
  }

  /** Emit the session's full result list; each entry is [transcript, isFinal]. */
  emit(results: [string, boolean][], resultIndex = 0) {
    this.onresult?.({ resultIndex, results: toResults(results) as never });
  }
}

function toResults(results: [string, boolean][]) {
  return results.map(([transcript, isFinal]) => Object.assign([{ transcript }], { isFinal }));
}

const latest = () => FakeRecognition.instances[FakeRecognition.instances.length - 1];

function setRecognition(ctor: unknown, prefixed = false) {
  const w = window as unknown as Record<string, unknown>;
  delete w.SpeechRecognition;
  delete w.webkitSpeechRecognition;
  if (ctor) w[prefixed ? 'webkitSpeechRecognition' : 'SpeechRecognition'] = ctor;
}

function setup(language: 'en' | 'hi' = 'en') {
  const onTranscript = jest.fn();
  const hook = renderHook(() => useSpeechInput({ language, onTranscript }));
  return { ...hook, onTranscript, lastText: () => onTranscript.mock.calls.at(-1)?.[0] };
}

/** Starts listening and lets the browser report the mic as open. */
function startListening(result: ReturnType<typeof setup>['result']) {
  act(() => result.current.start());
  act(() => latest().onstart?.());
}

beforeEach(() => {
  jest.useFakeTimers();
  FakeRecognition.instances = [];
  setRecognition(FakeRecognition);
});

afterEach(() => {
  jest.useRealTimers();
});

afterAll(() => setRecognition(null));

describe('recognitionLang', () => {
  it('listens in Indian English for English and Hindi for हिन्दी', () => {
    expect(recognitionLang('en')).toBe('en-IN');
    expect(recognitionLang('hi')).toBe('hi-IN');
  });
});

describe('toSpeechInputError', () => {
  it('groups the browser error codes into what the user can act on', () => {
    expect(toSpeechInputError('not-allowed')).toBe('blocked');
    expect(toSpeechInputError('service-not-allowed')).toBe('blocked');
    expect(toSpeechInputError('audio-capture')).toBe('blocked');
    expect(toSpeechInputError('no-speech')).toBe('no-speech');
    expect(toSpeechInputError('network')).toBe('network');
    expect(toSpeechInputError('language-not-supported')).toBe('unavailable');
  });
});

describe('sessionTranscript', () => {
  it('joins the final and interim results of a session', () => {
    expect(sessionTranscript(toResults([['I slept badly', true], [' this week', false]]) as never)).toBe(
      'I slept badly this week',
    );
  });

  it('does not repeat words when a later result re-sends earlier ones (Chrome on Android)', () => {
    const results = toResults([
      ['I slept', true],
      ['I slept badly', true],
      ['I slept badly this week', false],
    ]);
    expect(sessionTranscript(results as never)).toBe('I slept badly this week');
  });

  it('ignores a shorter copy of the words already there', () => {
    expect(sessionTranscript(toResults([['how can I sleep better', true], ['how can I', false]]) as never)).toBe(
      'how can I sleep better',
    );
  });

  it('tidies spacing and skips empty results', () => {
    expect(sessionTranscript(toResults([['  hello  ', true], ['', false], ['there ', false]]) as never)).toBe(
      'hello there',
    );
  });
});

describe('useSpeechInput', () => {
  it('reports unsupported in a browser without speech recognition', () => {
    setRecognition(null);
    const { result } = setup();
    expect(result.current.supported).toBe(false);
    act(() => result.current.start());
    expect(result.current.status).toBe('idle');
  });

  it('uses the WebKit-prefixed recognizer when that is the only one', () => {
    setRecognition(FakeRecognition, true);
    const { result } = setup();
    expect(result.current.supported).toBe(true);
  });

  it('listens continuously in the chosen language with interim words', () => {
    const { result } = setup('hi');
    act(() => result.current.start());
    expect(latest()).toMatchObject({ lang: 'hi-IN', continuous: true, interimResults: true });
    expect(latest().start).toHaveBeenCalled();
  });

  it('is "starting" until the browser opens the mic, then "listening"', () => {
    const { result } = setup();
    act(() => result.current.start());
    expect(result.current.status).toBe('starting');
    expect(result.current.startedAt).not.toBeNull();

    act(() => latest().onstart?.());
    expect(result.current.status).toBe('listening');
  });

  it('passes the growing transcript, interim words included, to the caller', () => {
    const { result, lastText } = setup();
    startListening(result);

    act(() => latest().emit([['I slept', false]]));
    expect(lastText()).toBe('I slept');
    act(() => latest().emit([['I slept badly', true], [' this week', false]], 1));
    expect(lastText()).toBe('I slept badly this week');
  });

  it('shows that speech is coming in, and stops showing it after a pause', () => {
    const { result } = setup();
    startListening(result);
    expect(result.current.hearing).toBe(false);

    act(() => latest().emit([['hello', false]]));
    expect(result.current.hearing).toBe(true);
    act(() => jest.advanceTimersByTime(1_500));
    expect(result.current.hearing).toBe(false);
  });

  it('keeps listening when the browser ends its session by itself, carrying the words over', () => {
    const { result, lastText } = setup();
    startListening(result);
    act(() => latest().emit([['I slept badly', true]]));
    const first = latest();

    act(() => first.onend?.());

    expect(FakeRecognition.instances).toHaveLength(2);
    expect(result.current.status).not.toBe('idle');
    act(() => latest().emit([['this week', false]]));
    expect(lastText()).toBe('I slept badly this week');
  });

  it('stops when the user taps stop, keeping the words, and does not restart', () => {
    const { result, lastText } = setup();
    startListening(result);
    act(() => latest().emit([['How am I doing', true]]));

    act(() => result.current.stop());

    expect(result.current.status).toBe('idle');
    expect(FakeRecognition.instances).toHaveLength(1);
    expect(lastText()).toBe('How am I doing');
  });

  it('still takes the last words that arrive between stop and the end of the session', () => {
    const { result, lastText } = setup();
    startListening(result);
    act(() => latest().emit([['How am I', false]]));
    latest().stop.mockImplementation(() => {});

    act(() => result.current.stop());
    act(() => latest().emit([['How am I doing', true]]));
    act(() => latest().onend?.());

    expect(lastText()).toBe('How am I doing');
    expect(result.current.status).toBe('idle');
  });

  it('cancel stops at once and ignores anything the browser sends afterwards', () => {
    const { result, onTranscript } = setup();
    startListening(result);
    act(() => latest().emit([['send this', false]]));
    const calls = onTranscript.mock.calls.length;

    act(() => result.current.cancel());
    act(() => latest().emit([['send this please', true]]));

    expect(latest().abort).toHaveBeenCalled();
    expect(onTranscript).toHaveBeenCalledTimes(calls);
    expect(result.current.status).toBe('idle');
  });

  it('stops by itself after a long silence, keeping what was said', () => {
    const { result, lastText } = setup();
    startListening(result);
    act(() => latest().emit([['Help me relax', true]]));

    act(() => jest.advanceTimersByTime(SILENCE_TIMEOUT_MS + 10));

    expect(result.current.status).toBe('idle');
    expect(result.current.error).toBeNull();
    expect(lastText()).toBe('Help me relax');
  });

  it('says it heard nothing when the silence runs out before any words', () => {
    const { result } = setup();
    startListening(result);

    act(() => jest.advanceTimersByTime(SILENCE_TIMEOUT_MS + 10));

    expect(result.current.status).toBe('error');
    expect(result.current.error).toBe('no-speech');
  });

  it('does not count silence while the browser is still asking for the microphone', () => {
    const { result } = setup();
    act(() => result.current.start());

    act(() => jest.advanceTimersByTime(SILENCE_TIMEOUT_MS * 2));

    expect(result.current.status).toBe('starting');
  });

  it('stops at the time limit', () => {
    const { result } = setup();
    startListening(result);
    for (let t = 0; t < MAX_LISTEN_MS; t += SILENCE_TIMEOUT_MS / 2) {
      act(() => latest().emit([[`word ${t}`, false]]));
      act(() => jest.advanceTimersByTime(SILENCE_TIMEOUT_MS / 2));
    }
    expect(result.current.status).toBe('idle');
  });

  it("treats the browser's own no-speech pause as a pause, not an error", () => {
    const { result } = setup();
    startListening(result);
    act(() => latest().emit([['hello', true]]));

    act(() => latest().onerror?.({ error: 'no-speech' }));

    expect(result.current.status).toBe('listening');
  });

  it('shows a blocked error when the microphone permission is refused', () => {
    const { result } = setup();
    act(() => result.current.start());
    act(() => latest().onerror?.({ error: 'not-allowed' }));
    act(() => latest().onend?.());

    expect(result.current.status).toBe('error');
    expect(result.current.error).toBe('blocked');
    expect(FakeRecognition.instances).toHaveLength(1);
  });

  it('shows a network error when the speech service cannot be reached', () => {
    const { result } = setup();
    startListening(result);
    act(() => latest().onerror?.({ error: 'network' }));
    expect(result.current.error).toBe('network');
  });

  it('clears the previous error when listening starts again', () => {
    const { result } = setup();
    act(() => result.current.start());
    act(() => latest().onerror?.({ error: 'not-allowed' }));
    act(() => result.current.start());
    expect(result.current.error).toBeNull();
    expect(result.current.status).toBe('starting');
  });

  it('clears a shown error on request', () => {
    const { result } = setup();
    act(() => result.current.start());
    act(() => latest().onerror?.({ error: 'not-allowed' }));
    act(() => result.current.clearError());
    expect(result.current.status).toBe('idle');
    expect(result.current.error).toBeNull();
  });

  it('treats a recognizer that refuses to start as unavailable', () => {
    const { result } = setup();
    const Throwing = class extends FakeRecognition {
      start = jest.fn(() => {
        throw new Error('InvalidStateError');
      });
    };
    setRecognition(Throwing);
    act(() => result.current.start());
    expect(result.current.status).toBe('error');
    expect(result.current.error).toBe('unavailable');
  });

  it('releases the microphone on unmount without showing an error', () => {
    const { result, unmount } = setup();
    startListening(result);
    const recognition = latest();
    unmount();
    expect(recognition.abort).toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(MAX_LISTEN_MS));
    expect(FakeRecognition.instances).toHaveLength(1);
  });

  it('ignores the "aborted" error that its own abort produces', () => {
    const { result } = setup();
    startListening(result);
    act(() => latest().onerror?.({ error: 'aborted' }));
    expect(result.current.error).toBeNull();
  });
});
