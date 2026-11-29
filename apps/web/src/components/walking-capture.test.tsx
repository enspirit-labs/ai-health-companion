import { render, screen } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { WalkingCapture } from './walking-capture';

// The guided walk needs a camera and the MediaPipe pose model — neither exists
// in jsdom, so both stay pending and the capture sits in its warm-up state.
jest.mock('next/navigation', () => ({ useRouter: () => ({ back: jest.fn(), push: jest.fn() }) }));
jest.mock('@/lib/use-compact-viewport', () => ({ useCompactViewport: () => false }));
jest.mock('@/lib/media/user-media', () => ({
  requestCameraStream: jest.fn(() => new Promise(() => {})),
  cameraErrorMessage: jest.fn(),
}));
jest.mock('@/lib/cv/pose-loader', () => ({
  getPoseLandmarker: jest.fn(() => new Promise(() => {})),
  getPoseConnections: jest.fn(() => new Promise(() => {})),
}));
jest.mock('@/lib/voice/use-speech-cue', () => {
  const voice = { supported: false, enable: jest.fn(), cue: jest.fn(), sayNow: jest.fn(), sayAndWait: jest.fn(), stop: jest.fn() };
  return { useSpeechCue: () => voice };
});

describe('WalkingCapture', () => {
  describe('while the camera warms up', () => {
    it('says the camera is starting and holds the begin button until it is ready', () => {
      render(<WalkingCapture isSubmitting={false} onCaptureFrames={jest.fn()} />);

      expect(screen.getByRole('status')).toHaveTextContent('Starting camera…');
      expect(screen.getByRole('button', { name: /preparing/i })).toBeDisabled();
    });
  });

  describe('in Hindi', () => {
    afterEach(() => {
      clearSavedLanguage();
    });

    it('shows the warm-up status and controls in Hindi', async () => {
      await renderInLanguage(<WalkingCapture isSubmitting={false} onCaptureFrames={jest.fn()} />, 'hi');

      expect(screen.getByRole('status')).toHaveTextContent('कैमरा शुरू हो रहा है…');
      expect(screen.getByRole('button', { name: /तैयारी हो रही है/ })).toBeDisabled();
      expect(screen.getByLabelText('लाइव कैमरा प्रीव्यू')).toBeInTheDocument();
    });
  });
});
