import { isSpeechSynthesisSupported, pickVoice, speak, speakableText, speechLangFor, stopSpeaking } from './speak';

const voice = (name: string, lang: string) => ({ name, lang }) as SpeechSynthesisVoice;

const HINDI = voice('Lekha', 'hi-IN');
const HINDI_BARE = voice('Hindi', 'hi');
const INDIAN_ENGLISH = voice('Rishi', 'en-IN');
const BRITISH = voice('Daniel', 'en-GB');
const AMERICAN = voice('Samantha', 'en-US');
const TAMIL = voice('Vani', 'ta-IN');

class FakeUtterance {
  lang = '';
  voice: SpeechSynthesisVoice | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public text: string) {}
}

let synth: { speak: jest.Mock; cancel: jest.Mock; getVoices: jest.Mock };

function installSynthesis(voices: SpeechSynthesisVoice[]) {
  synth = { speak: jest.fn(), cancel: jest.fn(), getVoices: jest.fn(() => voices) };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: FakeUtterance, configurable: true });
}

function removeSynthesis() {
  const w = window as unknown as Record<string, unknown>;
  delete w.speechSynthesis;
  delete w.SpeechSynthesisUtterance;
}

afterEach(removeSynthesis);

describe('speechLangFor', () => {
  it('reads Devanagari in Hindi and everything else in Indian English', () => {
    expect(speechLangFor('कृपया अभी मदद लें')).toBe('hi-IN');
    expect(speechLangFor('Please call 112 मदद')).toBe('hi-IN');
    expect(speechLangFor('Your scores look steady.')).toBe('en-IN');
    expect(speechLangFor('mujhe neend nahi aati')).toBe('en-IN');
  });
});

describe('speechLangFor with a display language', () => {
  it('reads Latin-script text in English on the Hindi screen (Hinglish), and Devanagari in Hindi on any screen', () => {
    expect(speechLangFor('mujhe neend nahi aati', 'hi')).toBe('en-IN');
    expect(speechLangFor('नमस्ते', 'en')).toBe('hi-IN');
    expect(speechLangFor('नमस्ते', 'hi')).toBe('hi-IN');
  });
});

describe('pickVoice', () => {
  it('picks the hi-IN voice for Hindi text, whatever the app language', () => {
    expect(pickVoice([AMERICAN, TAMIL, HINDI, INDIAN_ENGLISH], 'नमस्ते')).toBe(HINDI);
  });

  it('falls back to any Hindi voice, and to none (the browser default) when there is no Hindi voice', () => {
    expect(pickVoice([AMERICAN, HINDI_BARE], 'नमस्ते')).toBe(HINDI_BARE);
    expect(pickVoice([AMERICAN, TAMIL], 'नमस्ते')).toBeNull();
  });

  it('prefers Indian English, then British, then any English voice for English text', () => {
    expect(pickVoice([AMERICAN, BRITISH, INDIAN_ENGLISH], 'Hello')).toBe(INDIAN_ENGLISH);
    expect(pickVoice([AMERICAN, BRITISH], 'Hello')).toBe(BRITISH);
    expect(pickVoice([TAMIL, AMERICAN], 'Hello')).toBe(AMERICAN);
  });

  it('accepts underscore language tags some platforms report', () => {
    const android = voice('hi_IN voice', 'hi_IN');
    expect(pickVoice([android], 'नमस्ते')).toBe(android);
  });

  it('returns none while the voice list is still loading', () => {
    expect(pickVoice([], 'Hello')).toBeNull();
  });
});

describe('speakableText', () => {
  it('drops the bold markers so they are not read out', () => {
    expect(speakableText('Try a **10 minute** walk.')).toBe('Try a 10 minute walk.');
  });
});

describe('speak', () => {
  it('is a no-op without speech synthesis', async () => {
    expect(isSpeechSynthesisSupported()).toBe(false);
    await expect(speak('Hello')).resolves.toBeUndefined();
    expect(() => stopSpeaking()).not.toThrow();
  });

  it('stops anything already being read, then reads the text with the matching voice and language', () => {
    installSynthesis([AMERICAN, HINDI]);

    void speak('**कृपया** अभी मदद लें');

    expect(synth.cancel).toHaveBeenCalled();
    const utterance = synth.speak.mock.calls[0][0] as FakeUtterance;
    expect(utterance.text).toBe('कृपया अभी मदद लें');
    expect(utterance.lang).toBe('hi-IN');
    expect(utterance.voice).toBe(HINDI);
  });

  it('leaves the voice to the browser when none matches, but still sets the language', () => {
    installSynthesis([]);

    void speak('Hello');

    const utterance = synth.speak.mock.calls[0][0] as FakeUtterance;
    expect(utterance.voice).toBeNull();
    expect(utterance.lang).toBe('en-IN');
  });

  it('resolves when the reading ends or fails, so the button can reset', async () => {
    installSynthesis([]);

    const ended = speak('One');
    (synth.speak.mock.calls[0][0] as FakeUtterance).onend?.();
    await expect(ended).resolves.toBeUndefined();

    const failed = speak('Two');
    (synth.speak.mock.calls[1][0] as FakeUtterance).onerror?.();
    await expect(failed).resolves.toBeUndefined();
  });

  it('stopSpeaking cancels the browser speech', () => {
    installSynthesis([]);
    stopSpeaking();
    expect(synth.cancel).toHaveBeenCalled();
  });
});
