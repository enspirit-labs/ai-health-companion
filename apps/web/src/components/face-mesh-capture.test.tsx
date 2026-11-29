import { render, screen, waitFor } from '@testing-library/react';

import { getFaceLandmarker } from '@/lib/cv/face-landmarker-loader';
import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { FaceMeshCapture } from './face-mesh-capture';

// No camera or MediaPipe in jsdom: both requests stay pending, so the screen
// sits on its loading state, which is all these tests need.
jest.mock('next/navigation', () => ({ useRouter: () => ({ back: jest.fn(), push: jest.fn() }) }));
jest.mock('@/lib/use-compact-viewport', () => ({ useCompactViewport: () => false }));
jest.mock('@/lib/media/user-media', () => ({
  ...jest.requireActual('@/lib/media/user-media'),
  requestCameraStream: jest.fn(() => new Promise(() => {})),
}));
jest.mock('@/lib/cv/face-landmarker-loader', () => ({ getFaceLandmarker: jest.fn(() => new Promise(() => {})) }));

const mockGetFaceLandmarker = getFaceLandmarker as jest.Mock;

describe('FaceMeshCapture', () => {
  afterEach(() => {
    clearSavedLanguage();
    mockGetFaceLandmarker.mockImplementation(() => new Promise(() => {}));
  });

  describe('start screen', () => {
    it('shows the English scan status while the camera and model load', () => {
      render(
        <FaceMeshCapture isSubmitting={false} onCapture={jest.fn()} promptText="Look straight ahead" requiredRegions={['eyes']} assessmentKind="face" />,
      );

      expect(screen.getByText('Look straight ahead')).toBeInTheDocument();
      expect(screen.getByText('Initializing AI Vision…')).toBeInTheDocument();
      expect(screen.getByText('Scanning camera…')).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent('0 of 5 checks passed.');
      expect(screen.getByRole('button', { name: /capture photo/i })).toBeDisabled();
    });

    it('shows the scan status and check names in Hindi when Hindi is chosen', async () => {
      await renderInLanguage(
        <FaceMeshCapture isSubmitting={false} onCapture={jest.fn()} requiredRegions={['eyes']} assessmentKind="face" />,
        'hi',
      );

      expect(screen.getByText('AI विज़न शुरू हो रहा है…')).toBeInTheDocument();
      expect(screen.getByText('शुरू हो रहा है…')).toBeInTheDocument();
      expect(screen.getByText('चेहरा')).toBeInTheDocument();
      expect(screen.getByText('दूरी')).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent('5 में से 0 जाँचें पूरी हुईं।');
      expect(screen.getByRole('button', { name: /फ़ोटो लें/ })).toBeDisabled();
    });

    it('labels the Skin checks in Hindi', async () => {
      await renderInLanguage(<FaceMeshCapture isSubmitting={false} onCapture={jest.fn()} requiredRegions={[]} assessmentKind="skin" />, 'hi');

      expect(screen.getByText('फ़ोकस')).toBeInTheDocument();
      expect(screen.getByText('लाइव')).toBeInTheDocument();
    });
  });

  describe('model loading', () => {
    it('explains a face-tracking model failure in Hindi', async () => {
      mockGetFaceLandmarker.mockImplementation(() => Promise.reject(new Error('offline')));

      await renderInLanguage(
        <FaceMeshCapture isSubmitting={false} onCapture={jest.fn()} requiredRegions={['eyes']} assessmentKind="eye" />,
        'hi',
      );

      await waitFor(() =>
        expect(screen.getByRole('alert')).toHaveTextContent('फ़ेस ट्रैकिंग मॉडल लोड नहीं हो सका। पेज दोबारा लोड करके देखें।'),
      );
    });
  });
});
