import { render, screen } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { TeethCapture } from './teeth-capture';

// No camera or MediaPipe in jsdom: both requests stay pending, so the screen
// sits on its loading state, which is all these tests need.
jest.mock('next/navigation', () => ({ useRouter: () => ({ back: jest.fn(), push: jest.fn() }) }));
jest.mock('@/lib/use-compact-viewport', () => ({ useCompactViewport: () => false }));
jest.mock('@/lib/media/user-media', () => ({
  ...jest.requireActual('@/lib/media/user-media'),
  requestCameraStream: jest.fn(() => new Promise(() => {})),
}));
jest.mock('@/lib/cv/face-landmarker-loader', () => ({ getFaceLandmarker: jest.fn(() => new Promise(() => {})) }));

describe('TeethCapture', () => {
  afterEach(() => {
    clearSavedLanguage();
  });

  describe('start screen', () => {
    it('shows the English status while the camera and model load', () => {
      render(<TeethCapture isSubmitting={false} onCapture={jest.fn()} />);

      expect(screen.getByRole('status')).toHaveTextContent('Initializing…');
      expect(screen.getByText('Initializing AI Vision…')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /capture photo/i })).toBeDisabled();
    });

    it('shows the status and controls in Hindi when Hindi is chosen', async () => {
      await renderInLanguage(<TeethCapture isSubmitting={false} onCapture={jest.fn()} />, 'hi');

      expect(screen.getByRole('status')).toHaveTextContent('शुरू हो रहा है…');
      expect(screen.getByText('AI विज़न शुरू हो रहा है…')).toBeInTheDocument();
      expect(screen.getByText('कैमरा खोजा जा रहा है…')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /फ़ोटो लें/ })).toBeDisabled();
    });
  });
});
