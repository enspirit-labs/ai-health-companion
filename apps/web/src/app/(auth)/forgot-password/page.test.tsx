import { fireEvent, render, screen } from '@testing-library/react';

import { useForgotPassword } from '@/lib/auth/use-auth';
import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import ForgotPasswordPage from './page';

jest.mock('@/lib/auth/use-auth', () => ({ useForgotPassword: jest.fn() }));

const useForgotPasswordMock = useForgotPassword as jest.Mock;

describe('ForgotPasswordPage', () => {
  let mutateAsync: jest.Mock;

  beforeEach(() => {
    mutateAsync = jest.fn().mockResolvedValue({});
    useForgotPasswordMock.mockReturnValue({ mutateAsync, isSuccess: false });
  });

  afterEach(() => {
    clearSavedLanguage();
  });

  describe('language', () => {
    it('renders in English by default', () => {
      render(<ForgotPasswordPage />);
      expect(screen.getByText('Forgot your password?')).toBeInTheDocument();
      expect(screen.getByLabelText('Email')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Send reset link' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Back to sign in' })).toHaveAttribute('href', '/login');
    });

    it('renders the form in Hindi when Hindi is the saved language', async () => {
      await renderInLanguage(<ForgotPasswordPage />, 'hi');
      expect(screen.getByText('पासवर्ड भूल गए?')).toBeInTheDocument();
      expect(screen.getByLabelText('ईमेल')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'रीसेट लिंक भेजें' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'वापस साइन इन पर जाएँ' })).toHaveAttribute('href', '/login');
      expect(screen.queryByText('Forgot your password?')).not.toBeInTheDocument();
    });

    it('shows the validation error in Hindi', async () => {
      await renderInLanguage(<ForgotPasswordPage />, 'hi');
      fireEvent.click(screen.getByRole('button', { name: 'रीसेट लिंक भेजें' }));
      expect(await screen.findByText('सही ईमेल लिखें')).toBeInTheDocument();
      expect(mutateAsync).not.toHaveBeenCalled();
    });

    it('shows the "check your email" screen in Hindi once the link is sent', async () => {
      useForgotPasswordMock.mockReturnValue({ mutateAsync, isSuccess: true });
      await renderInLanguage(<ForgotPasswordPage />, 'hi');
      expect(screen.getByText('अपना ईमेल देखें')).toBeInTheDocument();
      expect(screen.getByText(/तो हमने पासवर्ड रीसेट करने का लिंक भेज दिया है/)).toBeInTheDocument();
    });
  });
});
