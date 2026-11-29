import { render, screen } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { MockModeBanner } from './mock-mode-banner';
import { useProviderMode } from '@/lib/provider-mode/use-provider-mode';

jest.mock('@/lib/provider-mode/use-provider-mode', () => ({
  useProviderMode: jest.fn(),
}));

const mockUseProviderMode = useProviderMode as jest.Mock;

describe('MockModeBanner', () => {
  it('shows a status banner when the mock provider is active', () => {
    mockUseProviderMode.mockReturnValue({ data: { mock: true } });
    render(<MockModeBanner />);

    expect(screen.getByRole('status')).toHaveTextContent(/mock provider/i);
  });

  it('renders nothing when a real provider is active', () => {
    mockUseProviderMode.mockReturnValue({ data: { mock: false } });
    render(<MockModeBanner />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('renders nothing while loading or on error', () => {
    mockUseProviderMode.mockReturnValue({ data: undefined });
    render(<MockModeBanner />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  describe('language', () => {
    afterEach(() => {
      clearSavedLanguage();
    });

    it('shows the banner in Hindi when Hindi is the saved language', async () => {
      mockUseProviderMode.mockReturnValue({ data: { mock: true } });
      await renderInLanguage(<MockModeBanner />, 'hi');

      expect(screen.getByRole('status')).toHaveTextContent(/^डेमो मोड:/);
      expect(screen.getByRole('status')).not.toHaveTextContent(/Demo mode/);
    });
  });
});
