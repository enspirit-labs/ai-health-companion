import { render, screen } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { PostureCapture } from './posture-capture';

// No camera or MediaPipe in jsdom: both requests stay pending, so the screen
// sits on its "starting camera" state, which is all these tests need.
jest.mock('next/navigation', () => ({ useRouter: () => ({ back: jest.fn(), push: jest.fn() }) }));
jest.mock('@/lib/use-compact-viewport', () => ({ useCompactViewport: () => false }));
jest.mock('@/lib/media/user-media', () => ({
  ...jest.requireActual('@/lib/media/user-media'),
  requestCameraStream: jest.fn(() => new Promise(() => {})),
}));
jest.mock('@/lib/cv/pose-loader', () => ({
  getPoseLandmarker: jest.fn(() => new Promise(() => {})),
  getPoseConnections: jest.fn(() => new Promise(() => {})),
}));

describe('PostureCapture', () => {
  afterEach(() => {
    clearSavedLanguage();
  });

  describe('start screen', () => {
    it('shows the English body checklist for the front step', () => {
      render(<PostureCapture isSubmitting={false} onCapture={jest.fn()} promptText="Stand facing the camera" orientation="front" />);

      expect(screen.getByText('Stand facing the camera')).toBeInTheDocument();
      expect(screen.getByText('Starting camera…')).toBeInTheDocument();
      for (const label of ['Head', 'Torso', 'Arms', 'Legs']) expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /capture photo/i })).toBeDisabled();
    });

    it('shows the body checklist in Hindi for the front step', async () => {
      await renderInLanguage(<PostureCapture isSubmitting={false} onCapture={jest.fn()} orientation="front" />, 'hi');

      expect(screen.getByText('कैमरा चालू हो रहा है…')).toBeInTheDocument();
      for (const label of ['सिर', 'धड़', 'बाँहें', 'पैर']) expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /फ़ोटो लें/ })).toBeDisabled();
    });

    it('relabels the checklist in Hindi for a side step', async () => {
      await renderInLanguage(<PostureCapture isSubmitting={false} onCapture={jest.fn()} orientation="left" />, 'hi');

      expect(screen.getByText('घुमाव')).toBeInTheDocument();
      expect(screen.getByText('पोज़िशन')).toBeInTheDocument();
    });
  });
});
