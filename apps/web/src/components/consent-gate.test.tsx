import { render, screen } from '@testing-library/react';

import { useCurrentUser } from '@/lib/auth/use-auth';
import { useUpdateConsent } from '@/lib/consent/use-consent';
import { ConsentGate } from './consent-gate';
import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';

jest.mock('@/lib/auth/use-auth', () => ({ useCurrentUser: jest.fn() }));
jest.mock('@/lib/consent/use-consent', () => ({ useUpdateConsent: jest.fn() }));

const mockUseCurrentUser = useCurrentUser as jest.Mock;
const mockUseUpdateConsent = useUpdateConsent as jest.Mock;

describe('ConsentGate', () => {
  beforeEach(() => {
    mockUseUpdateConsent.mockReturnValue({ isPending: false, mutate: jest.fn() });
  });

  it('shows a loading state while the user is loading', () => {
    mockUseCurrentUser.mockReturnValue({ data: undefined, isLoading: true });
    render(
      <ConsentGate type="CAMERA">
        <p>protected content</p>
      </ConsentGate>,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('protected content')).toBeNull();
  });

  it('renders children directly once consent is already granted', () => {
    mockUseCurrentUser.mockReturnValue({ data: { consentCamera: true, consentMicrophone: false }, isLoading: false });
    render(
      <ConsentGate type="CAMERA">
        <p>protected content</p>
      </ConsentGate>,
    );
    expect(screen.getByText('protected content')).toBeInTheDocument();
  });

  it('offers a skip path when consent has not been granted', () => {
    mockUseCurrentUser.mockReturnValue({ data: { consentCamera: false, consentMicrophone: false }, isLoading: false });
    render(
      <ConsentGate type="CAMERA">
        <p>protected content</p>
      </ConsentGate>,
    );
    expect(screen.getByRole('button', { name: /not now/i })).toBeInTheDocument();
    expect(screen.getByText(/skip anytime/i)).toBeInTheDocument();
    expect(screen.queryByText('protected content')).toBeNull();
  });

  describe('in Hindi', () => {
    afterEach(() => {
      clearSavedLanguage();
    });

    it('asks for camera access in Hindi and still records the camera consent', async () => {
      const mutate = jest.fn();
      mockUseUpdateConsent.mockReturnValue({ isPending: false, mutate });
      mockUseCurrentUser.mockReturnValue({ data: { consentCamera: false, consentMicrophone: false }, isLoading: false });

      await renderInLanguage(
        <ConsentGate type="CAMERA">
          <p>protected content</p>
        </ConsentGate>,
        'hi',
      );

      expect(screen.getByText('कैमरे की इजाज़त चाहिए')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'अभी नहीं' })).toBeInTheDocument();
      expect(screen.getByText(/जब चाहें छोड़ दें/)).toBeInTheDocument();
      screen.getByRole('button', { name: 'कैमरे की इजाज़त दें' }).click();
      expect(mutate).toHaveBeenCalledWith({ type: 'CAMERA', granted: true });
    });

    it('asks for microphone access in Hindi', async () => {
      mockUseCurrentUser.mockReturnValue({ data: { consentCamera: false, consentMicrophone: false }, isLoading: false });

      await renderInLanguage(
        <ConsentGate type="MICROPHONE">
          <p>protected content</p>
        </ConsentGate>,
        'hi',
      );

      expect(screen.getByText('माइक्रोफ़ोन की इजाज़त चाहिए')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'माइक्रोफ़ोन की इजाज़त दें' })).toBeInTheDocument();
    });
  });
});
