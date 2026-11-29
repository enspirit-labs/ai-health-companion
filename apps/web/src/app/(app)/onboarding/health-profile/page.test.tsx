import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useCurrentUser } from '@/lib/auth/use-auth';
import { useAnswerHealthProfileQuestion, useHealthProfile } from '@/lib/health-profile/use-health-profile';
import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import HealthProfileOnboardingPage from './page';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));
jest.mock('@/lib/auth/use-auth', () => ({
  useCurrentUser: jest.fn(),
}));
jest.mock('@/lib/health-profile/use-health-profile', () => ({
  useHealthProfile: jest.fn(),
  useAnswerHealthProfileQuestion: jest.fn(),
}));

const mockUseHealthProfile = useHealthProfile as jest.Mock;
const mockUseAnswerHealthProfileQuestion = useAnswerHealthProfileQuestion as jest.Mock;

describe('HealthProfileOnboardingPage', () => {
  beforeEach(() => {
    mockUseAnswerHealthProfileQuestion.mockReturnValue({ isPending: false, mutate: jest.fn() });
    (useCurrentUser as jest.Mock).mockReturnValue({ data: { hasHealthProfile: false, fullName: 'Test User' } });
  });

  it('shows a loading state while the profile is pending', () => {
    mockUseHealthProfile.mockReturnValue({ isLoading: true, isError: false, data: undefined, refetch: jest.fn() });
    render(<HealthProfileOnboardingPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('shows an error state when the profile fails to load', () => {
    mockUseHealthProfile.mockReturnValue({ isLoading: false, isError: true, data: undefined, refetch: jest.fn() });
    render(<HealthProfileOnboardingPage />);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load your health profile.');
  });

  it('shows the intro card before the first question of a fresh profile', () => {
    mockUseHealthProfile.mockReturnValue({
      isLoading: false,
      isError: false,
      data: { profile: null, isComplete: false, nextQuestion: 'age' },
      refetch: jest.fn(),
    });
    render(<HealthProfileOnboardingPage />);
    expect(screen.getByText(/let's build your health profile/i)).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Age')).not.toBeInTheDocument();
  });

  it('asks the first question once the intro is dismissed', async () => {
    const user = userEvent.setup();
    mockUseHealthProfile.mockReturnValue({
      isLoading: false,
      isError: false,
      data: { profile: null, isComplete: false, nextQuestion: 'age' },
      refetch: jest.fn(),
    });
    render(<HealthProfileOnboardingPage />);
    await user.click(screen.getByRole('button', { name: "Let's get started" }));
    expect(screen.getByPlaceholderText('Age')).toBeInTheDocument();
  });

  it('skips the intro card when resuming mid-flow', () => {
    mockUseHealthProfile.mockReturnValue({
      isLoading: false,
      isError: false,
      data: { profile: null, isComplete: false, nextQuestion: 'gender' },
      refetch: jest.fn(),
    });
    render(<HealthProfileOnboardingPage />);
    expect(screen.queryByText("Let's build your health profile")).not.toBeInTheDocument();
    expect(screen.getByText('What is your gender?')).toBeInTheDocument();
  });

  it('shows the completion message once done', () => {
    mockUseHealthProfile.mockReturnValue({
      isLoading: false,
      isError: false,
      data: { profile: null, isComplete: true, nextQuestion: null },
      refetch: jest.fn(),
    });
    render(<HealthProfileOnboardingPage />);
    expect(screen.getByRole('status')).toHaveTextContent(/all set/i);
  });

  describe('in Hindi', () => {
    afterEach(() => {
      clearSavedLanguage();
    });

    it('shows the intro card in Hindi', async () => {
      mockUseHealthProfile.mockReturnValue({
        isLoading: false,
        isError: false,
        data: { profile: null, isComplete: false, nextQuestion: 'age' },
        refetch: jest.fn(),
      });
      await renderInLanguage(<HealthProfileOnboardingPage />, 'hi');
      expect(screen.getByRole('heading', { name: 'स्वागत है, Test' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'चलिए शुरू करें' })).toBeInTheDocument();
    });

    it('asks a question with Hindi prompt and options, and still sends the same option value', async () => {
      const user = userEvent.setup();
      const mutate = jest.fn();
      mockUseAnswerHealthProfileQuestion.mockReturnValue({ isPending: false, mutate });
      mockUseHealthProfile.mockReturnValue({
        isLoading: false,
        isError: false,
        data: { profile: null, isComplete: false, nextQuestion: 'gender' },
        refetch: jest.fn(),
      });
      await renderInLanguage(<HealthProfileOnboardingPage />, 'hi');

      expect(screen.getByRole('heading', { name: 'हेल्थ प्रोफ़ाइल' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'आपका जेंडर क्या है?' })).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toHaveAccessibleName('सवाल 2, कुल 14 में से');
      expect(screen.getByRole('button', { name: /पिछला/ })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'महिला' }));
      await user.click(screen.getByRole('button', { name: 'आगे बढ़ें' }));

      expect(mutate).toHaveBeenCalledWith({ gender: 'FEMALE' }, expect.anything());
    });

    it('shows the completion message in Hindi', async () => {
      mockUseHealthProfile.mockReturnValue({
        isLoading: false,
        isError: false,
        data: { profile: null, isComplete: true, nextQuestion: null },
        refetch: jest.fn(),
      });
      await renderInLanguage(<HealthProfileOnboardingPage />, 'hi');
      expect(screen.getByRole('status')).toHaveTextContent('सब तैयार!');
    });
  });

  it('renders in English by default, with English option labels', async () => {
    const user = userEvent.setup();
    const mutate = jest.fn();
    mockUseAnswerHealthProfileQuestion.mockReturnValue({ isPending: false, mutate });
    mockUseHealthProfile.mockReturnValue({
      isLoading: false,
      isError: false,
      data: { profile: null, isComplete: false, nextQuestion: 'gender' },
      refetch: jest.fn(),
    });
    render(<HealthProfileOnboardingPage />);

    expect(screen.getByRole('progressbar')).toHaveAccessibleName('Question 2 of 14');
    await user.click(screen.getByRole('button', { name: 'Female' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(mutate).toHaveBeenCalledWith({ gender: 'FEMALE' }, expect.anything());
  });
});
