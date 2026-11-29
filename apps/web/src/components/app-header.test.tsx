import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { AppHeader } from './app-header';

// ResizeObserver is not implemented in jsdom — same pattern as
// dropdown-menu.test.tsx. AppHeader uses it to publish --header-height.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  window.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
});

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

jest.mock('@/lib/auth/use-auth', () => ({
  useCurrentUser: jest.fn(() => ({ data: null })),
  useLogout: jest.fn(() => ({ mutate: jest.fn() })),
  useTimezoneSync: jest.fn(),
}));

describe('AppHeader', () => {
  describe('wordmark and logo link', () => {
    it('dashboard logo link aria-label uses a comma, not an em-dash', () => {
      render(<AppHeader />);
      // Verifies the em-dash was replaced: "AI Health Companion, go to dashboard"
      expect(
        screen.getByRole('link', { name: 'AI Health Companion, go to dashboard' }),
      ).toBeInTheDocument();
    });

    it('visible wordmark reads "AI Health Companion"', () => {
      render(<AppHeader />);
      expect(screen.getByText('AI Health Companion')).toBeInTheDocument();
    });
  });

  describe('language', () => {
    afterEach(clearSavedLanguage);

    it('always shows the language switch in the header', () => {
      render(<AppHeader />);
      expect(screen.getByRole('group', { name: 'Language / भाषा' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
    });

    it('shows the navigation and the account menu in Hindi when Hindi is chosen', async () => {
      await renderInLanguage(<AppHeader />, 'hi');

      expect(screen.getByRole('link', { name: 'डैशबोर्ड' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'कोच से बात करें' })).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'खाता' }));
      expect(await screen.findByRole('menuitem', { name: 'मेरे लक्ष्य' })).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'प्राइवेसी सेटिंग्स' })).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'आपका डेटा' })).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'साइन आउट' })).toBeInTheDocument();
    });

    it('switches the header to Hindi from its own switch', async () => {
      await renderInLanguage(<AppHeader />, 'en');
      await userEvent.click(screen.getByRole('button', { name: 'हिन्दी' }));
      expect(screen.getByRole('link', { name: 'कोच से बात करें' })).toBeInTheDocument();
    });
  });
});
