import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { cameraErrorMessage } from '@/lib/media/user-media';
import { MediaErrorState } from './media-error-state';

describe('MediaErrorState', () => {
  it('renders the error message in an alert region', () => {
    render(<MediaErrorState error={{ kind: 'denied', message: 'Camera access was denied.' }} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Camera access was denied.');
  });

  it('renders distinct copy for an unavailable device', () => {
    render(<MediaErrorState error={{ kind: 'unavailable', message: 'No camera was found on this device.' }} />);
    expect(screen.getByRole('alert')).toHaveTextContent('No camera was found on this device.');
  });

  it('has no axe violations', async () => {
    const { container } = render(<MediaErrorState error={{ kind: 'insecure', message: 'Needs HTTPS.' }} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  describe('in Hindi', () => {
    afterEach(() => {
      clearSavedLanguage();
    });

    it('shows a declined camera permission in Hindi', async () => {
      const error = cameraErrorMessage(new DOMException('denied', 'NotAllowedError'));
      await renderInLanguage(<MediaErrorState error={error} />, 'hi');

      expect(screen.getByRole('alert')).toHaveTextContent('कैमरे की अनुमति नहीं मिली।');
    });

    it('falls back to the English message when it has no Hindi for it', async () => {
      await renderInLanguage(<MediaErrorState error={{ kind: 'insecure', message: 'Needs HTTPS.' }} />, 'hi');

      expect(screen.getByRole('alert')).toHaveTextContent('Needs HTTPS.');
    });
  });
});
