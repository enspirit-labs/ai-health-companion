import { render, screen } from '@testing-library/react';

import { useUpcomingAssessments } from '@/lib/dashboard/use-dashboard';
import AssessmentsHubPage from './page';
import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';

jest.mock('@/lib/dashboard/use-dashboard', () => ({ useUpcomingAssessments: jest.fn() }));
// The module sections read feature flags to hide gated assessments.
jest.mock('@/lib/feature-flags/use-feature-flags', () => ({ useFeatureFlags: () => ({ data: undefined }) }));

const mockUseUpcomingAssessments = useUpcomingAssessments as jest.Mock;

describe('AssessmentsHubPage', () => {
  beforeEach(() => {
    mockUseUpcomingAssessments.mockReturnValue({ data: [] });
  });

  it('lists real assessments', () => {
    render(<AssessmentsHubPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Assessments' })).toBeInTheDocument();
    expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
  });

  it('does not link to the removed simulated vitals preview', () => {
    render(<AssessmentsHubPage />);

    expect(screen.queryByRole('link', { name: /vitals scan/i })).toBeNull();
    for (const link of screen.getAllByRole('link')) {
      expect(link).not.toHaveAttribute('href', expect.stringContaining('vitals'));
    }
  });

  describe('in Hindi', () => {
    afterEach(() => {
      clearSavedLanguage();
    });

    it('shows the page, modules and assessment cards in Hindi', async () => {
      // Everything but Lifestyle is done, so cards show both Start and Retake.
      mockUseUpcomingAssessments.mockReturnValue({ data: ['LIFESTYLE'] });
      await renderInLanguage(<AssessmentsHubPage />, 'hi');

      expect(screen.getByRole('heading', { level: 1, name: 'जाँच' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: 'कैमरे से जाँच' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: 'लाइफ़स्टाइल' })).toBeInTheDocument();
      expect(screen.getByText('रोज़ की आदतों पर कुछ छोटे सवाल।')).toBeInTheDocument();
      expect(screen.getByText('लाइफ़स्टाइल की जाँच')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'शुरू करें' })).toHaveAttribute('href', '/assessments/lifestyle');
      expect(screen.getAllByRole('link', { name: /फिर से करें/ }).length).toBeGreaterThan(0);
      expect(screen.getAllByText('सब पूरी').length).toBeGreaterThan(0);
      expect(screen.queryByText('Start')).toBeNull();
    });
  });
});
