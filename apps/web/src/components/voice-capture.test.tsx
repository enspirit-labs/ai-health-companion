import { render, screen } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { requestMicrophoneStream } from '@/lib/media/user-media';
import { VoiceCapture } from './voice-capture';

jest.mock('@/lib/media/user-media', () => ({
  requestMicrophoneStream: jest.fn(),
  microphoneErrorMessage: jest.fn(),
}));
jest.mock('@/lib/voice/use-speech-cue', () => ({
  useSpeechCue: () => ({
    supported: true,
    enable: jest.fn(),
    cue: jest.fn(),
    sayNow: jest.fn(),
    sayAndWait: jest.fn(() => Promise.resolve()),
    stop: jest.fn(),
  }),
}));

const mockRequestMicrophoneStream = requestMicrophoneStream as jest.Mock;

describe('VoiceCapture', () => {
  beforeEach(() => {
    mockRequestMicrophoneStream.mockResolvedValue({ getTracks: () => [] });
  });

  afterEach(() => {
    clearSavedLanguage();
  });

  it('shows the briefing, the passage and the start button once the microphone is ready', async () => {
    render(<VoiceCapture isSubmitting={false} onCapture={jest.fn()} />);

    expect(await screen.findByRole('button', { name: 'Play instructions & start' })).toBeEnabled();
    expect(screen.getByText('Before you start')).toBeInTheDocument();
    expect(screen.getByText('Speak louder than usual, and pronounce each word clearly.')).toBeInTheDocument();
    expect(screen.getByText(/The sun was warm on my face this morning/)).toBeInTheDocument();
  });

  it('shows the briefing and the reading passage in Hindi', async () => {
    await renderInLanguage(<VoiceCapture isSubmitting={false} onCapture={jest.fn()} />, 'hi');

    expect(await screen.findByRole('button', { name: 'निर्देश सुनें और शुरू करें' })).toBeEnabled();
    expect(screen.getByText('शुरू करने से पहले')).toBeInTheDocument();
    expect(screen.getByText('कोई शांत जगह चुनें और डिवाइस को हाथ भर की दूरी पर रखें।')).toBeInTheDocument();
    expect(screen.getByText(/आज सुबह चेहरे पर धूप गुनगुनी लग रही थी/)).toBeInTheDocument();
    expect(screen.queryByText(/The sun was warm/)).toBeNull();
  });
});
