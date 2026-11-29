import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';

import { useDashboardRecommendations } from '@/lib/dashboard/use-dashboard';
import { useGoals } from '@/lib/goals/use-goals';
import RecommendationsPage from './page';

// Radix's popper-based positioning (SelectContent's default position="popper")
// calls ResizeObserver, which jsdom doesn't implement.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  window.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
  // Radix Select needs these for its open/scroll-into-view behavior; jsdom implements neither.
  window.HTMLElement.prototype.hasPointerCapture = () => false;
  window.HTMLElement.prototype.scrollIntoView = () => {};
});

jest.mock('@/lib/dashboard/use-dashboard', () => ({
  useDashboardRecommendations: jest.fn(),
}));

jest.mock('@/lib/goals/use-goals', () => ({ useGoals: jest.fn() }));

const mockUseDashboardRecommendations = useDashboardRecommendations as jest.Mock;
const mockUseGoals = useGoals as jest.Mock;

beforeEach(() => {
  mockUseGoals.mockReturnValue({ data: { goals: [] } });
});

const FACE_HIGH = { title: 'See a doctor', detail: 'Details', priority: 'HIGH', sourceAssessment: 'FACE' };
const EYE_LOW = { title: 'Blink more', detail: 'Details', priority: 'LOW', sourceAssessment: 'EYE' };

describe('RecommendationsPage', () => {
  it('shows a loading state while the query is pending', () => {
    mockUseDashboardRecommendations.mockReturnValue({ isLoading: true, isError: false, data: undefined, refetch: jest.fn() });
    render(<RecommendationsPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading recommendations…');
  });

  it('shows an error state when the query fails', () => {
    mockUseDashboardRecommendations.mockReturnValue({ isLoading: false, isError: true, data: undefined, refetch: jest.fn() });
    render(<RecommendationsPage />);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load your recommendations.');
  });

  it('shows an empty state when there are no recommendations', () => {
    mockUseDashboardRecommendations.mockReturnValue({ isLoading: false, isError: false, data: [], refetch: jest.fn() });
    render(<RecommendationsPage />);
    expect(screen.getByText(/complete an assessment/i)).toBeInTheDocument();
  });

  it('renders the recommendations feed on success', () => {
    mockUseDashboardRecommendations.mockReturnValue({ isLoading: false, isError: false, data: [FACE_HIGH], refetch: jest.fn() });
    render(<RecommendationsPage />);
    expect(screen.getByText('See a doctor')).toBeInTheDocument();
  });

  // (Important): no way to tell a short filtered list from an over-filtered one.
  it('shows a result count once a filter narrows the list', async () => {
    const user = userEvent.setup();
    mockUseDashboardRecommendations.mockReturnValue({
      isLoading: false,
      isError: false,
      data: [FACE_HIGH, EYE_LOW],
      refetch: jest.fn(),
    });
    render(<RecommendationsPage />);

    expect(screen.queryByText(/showing \d+ of \d+/i)).toBeNull();

    await user.click(screen.getByRole('combobox', { name: 'Filter by priority' }));
    await user.click(screen.getByRole('option', { name: 'Low priority' }));

    expect(screen.getByText('Showing 1 of 2')).toBeInTheDocument();
    expect(screen.getByText('Blink more')).toBeInTheDocument();
    expect(screen.queryByText('See a doctor')).toBeNull();
  });

  // recommendations are ranked and filtered by the user's goals.
  describe('with personal goals', () => {
    const SQUATS_LOW = { title: 'Squat gently', detail: 'Details', priority: 'LOW', sourceAssessment: 'SQUATS' };

    beforeEach(() => {
      mockUseGoals.mockReturnValue({ data: { goals: ['MOVEMENT'] } });
      mockUseDashboardRecommendations.mockReturnValue({
        isLoading: false,
        isError: false,
        data: [FACE_HIGH, SQUATS_LOW],
        refetch: jest.fn(),
      });
    });

    it('lists goal-related guidance first', () => {
      render(<RecommendationsPage />);
      const items = screen.getAllByRole('listitem');
      expect(items[0]).toHaveTextContent('Squat gently');
      expect(items[1]).toHaveTextContent('See a doctor');
    });

    it('hides unrelated guidance when "Only guidance for my goals" is ticked', async () => {
      render(<RecommendationsPage />);
      await userEvent.click(screen.getByRole('checkbox', { name: /only guidance for my goals/i }));
      expect(screen.queryByText('See a doctor')).toBeNull();
      expect(screen.getByText('Squat gently')).toBeInTheDocument();
    });
  });

  describe('language', () => {
    afterEach(() => clearSavedLanguage());

    it('renders the heading, filters and priority labels in Hindi', async () => {
      const user = userEvent.setup();
      mockUseGoals.mockReturnValue({ data: { goals: ['SLEEP'] } });
      mockUseDashboardRecommendations.mockReturnValue({ isLoading: false, isError: false, data: [FACE_HIGH, EYE_LOW], refetch: jest.fn() });
      await renderInLanguage(<RecommendationsPage />, 'hi');

      expect(screen.getByRole('heading', { name: 'सुझाव' })).toBeInTheDocument();
      expect(screen.getByRole('combobox', { name: 'जाँच के हिसाब से छाँटें' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'सिर्फ़ मेरे लक्ष्यों वाले सुझाव' })).toBeInTheDocument();

      await user.click(screen.getByRole('combobox', { name: 'ज़रूरत के हिसाब से छाँटें' }));
      expect(screen.getByRole('option', { name: 'सारे सुझाव' })).toBeInTheDocument();
      await user.click(screen.getByRole('option', { name: 'ज़्यादा ज़रूरी' }));

      // Recommendation text is AI output and stays as the server sent it.
      expect(screen.getByText('See a doctor')).toBeInTheDocument();
      expect(screen.queryByText('Blink more')).toBeNull();
      expect(screen.getByText('2 में से 1 दिखाए जा रहे हैं')).toBeInTheDocument();
    });

    it('shows the error state in Hindi', async () => {
      mockUseDashboardRecommendations.mockReturnValue({ isLoading: false, isError: true, data: undefined, refetch: jest.fn() });
      await renderInLanguage(<RecommendationsPage />, 'hi');
      expect(screen.getByRole('alert')).toHaveTextContent('आपके सुझाव लोड नहीं हो सके।');
    });
  });
});
