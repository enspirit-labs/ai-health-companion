import { render, screen, waitFor } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { requestCameraStream } from '@/lib/media/user-media';
import { FaceCapture } from './face-capture';

// No camera or MediaPipe in jsdom: both requests stay pending, so the screen
// sits on its "starting camera" state, which is all these tests need.
jest.mock('next/navigation', () => ({ useRouter: () => ({ back: jest.fn(), push: jest.fn() }) }));
jest.mock('@/lib/use-compact-viewport', () => ({ useCompactViewport: () => false }));
jest.mock('@/lib/media/user-media', () => ({
  ...jest.requireActual('@/lib/media/user-media'),
  requestCameraStream: jest.fn(() => new Promise(() => {})),
}));
jest.mock('@/lib/cv/face-detector-loader', () => ({ getFaceDetector: jest.fn(() => new Promise(() => {})) }));

const mockRequestCameraStream = requestCameraStream as jest.Mock;

describe('FaceCapture', () => {
  afterEach(() => {
    clearSavedLanguage();
    mockRequestCameraStream.mockImplementation(() => new Promise(() => {}));
  });

  describe('start screen', () => {
    it('shows the English capture controls while the camera starts', () => {
      render(<FaceCapture isSubmitting={false} onCapture={jest.fn()} promptText="Show the patch of skin" />);

      expect(screen.getByText('Show the patch of skin')).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent('Starting camera…');
      expect(screen.getByRole('button', { name: /capture photo/i })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Close camera' })).toBeInTheDocument();
    });

    it('shows the capture controls in Hindi when Hindi is chosen', async () => {
      await renderInLanguage(<FaceCapture isSubmitting={false} onCapture={jest.fn()} />, 'hi');

      expect(screen.getByRole('status')).toHaveTextContent('कैमरा चालू हो रहा है…');
      expect(screen.getByRole('button', { name: /फ़ोटो लें/ })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'कैमरा बंद करें' })).toBeInTheDocument();
      expect(screen.getByLabelText('कैमरे का लाइव प्रीव्यू')).toBeInTheDocument();
    });
  });

  describe('camera access', () => {
    it('explains a declined camera permission in Hindi', async () => {
      mockRequestCameraStream.mockImplementation(() => Promise.reject(new DOMException('denied', 'NotAllowedError')));

      await renderInLanguage(<FaceCapture isSubmitting={false} onCapture={jest.fn()} />, 'hi');

      await waitFor(() =>
        expect(screen.getByRole('alert')).toHaveTextContent('कैमरे की अनुमति नहीं मिली। आगे बढ़ने के लिए ब्राउज़र की साइट सेटिंग में इसे चालू करें।'),
      );
    });
  });
});
