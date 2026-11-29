import { fireEvent, render, screen } from '@testing-library/react';

import { useResetPassword } from '@/lib/auth/use-auth';
import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import ResetPasswordPage from './page';

const push = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams({ email: 'b@example.com', token: 'reset-token' }),
}));
jest.mock('@/lib/auth/use-auth', () => ({ useResetPassword: jest.fn() }));

const useResetPasswordMock = useResetPassword as jest.Mock;

describe('ResetPasswordPage', () => {
  let mutateAsync: jest.Mock;

  beforeEach(() => {
    push.mockReset();
    mutateAsync = jest.fn().mockResolvedValue({});
    useResetPasswordMock.mockReturnValue({ mutateAsync });
  });

  afterEach(() => {
    clearSavedLanguage();
  });

  describe('language', () => {
    it('renders in English by default', () => {
      render(<ResetPasswordPage />);
      expect(screen.getByText('Choose a new password for your account.')).toBeInTheDocument();
      expect(screen.getByLabelText('New password')).toBeInTheDocument();
      expect(screen.getByLabelText('Confirm new password')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Show confirm password' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Reset password' })).toBeInTheDocument();
    });

    it('renders the form in Hindi when Hindi is the saved language', async () => {
      await renderInLanguage(<ResetPasswordPage />, 'hi');
      expect(screen.getByText('अपना पासवर्ड रीसेट करें')).toBeInTheDocument();
      expect(screen.getByLabelText('नया पासवर्ड')).toBeInTheDocument();
      expect(screen.getByLabelText('नया पासवर्ड दोबारा लिखें')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'पासवर्ड दिखाएँ' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'दोबारा लिखा पासवर्ड दिखाएँ' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'पासवर्ड रीसेट करें' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'वापस साइन इन पर जाएँ' })).toHaveAttribute('href', '/login');
      expect(screen.queryByText('Reset your password')).not.toBeInTheDocument();
    });

    it('shows the validation errors in Hindi', async () => {
      await renderInLanguage(<ResetPasswordPage />, 'hi');
      fireEvent.change(screen.getByLabelText('नया पासवर्ड'), { target: { value: 'Passw0rd1' } });
      fireEvent.change(screen.getByLabelText('नया पासवर्ड दोबारा लिखें'), { target: { value: 'Different1' } });
      fireEvent.click(screen.getByRole('button', { name: 'पासवर्ड रीसेट करें' }));
      expect(await screen.findByText('दोनों पासवर्ड एक जैसे नहीं हैं')).toBeInTheDocument();
      expect(mutateAsync).not.toHaveBeenCalled();
    });
  });
});
