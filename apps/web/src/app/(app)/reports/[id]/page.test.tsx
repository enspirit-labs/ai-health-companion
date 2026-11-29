import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { useReport } from '@/lib/reports/use-reports';
import ReportDetailPage from './page';

jest.mock('@/lib/reports/use-reports', () => ({ useReport: jest.fn() }));

const mockUseReport = useReport as jest.Mock;

const READY = {
  id: 'r1',
  title: 'Face Assessment Report',
  status: 'READY',
  summary: 'Your skin looks well rested.',
  createdAt: '2026-01-01T17:14:11.000Z',
  sections: [
    {
      id: 's1',
      heading: 'Face',
      order: 0,
      assessmentType: 'FACE',
      score: 78,
      riskLevel: 'LOW',
      observations: [{ label: 'skin_texture', value: 'Even' }],
      recommendations: [{ title: 'Drink water', detail: 'Keep a bottle close by.', priority: 'HIGH' }],
    },
  ],
};

function success(data: unknown) {
  return { isLoading: false, isError: false, data, refetch: jest.fn() };
}

// The page unwraps `params` with React's use, so it needs a Suspense boundary.
function page() {
  return (
    <Suspense fallback={null}>
      <ReportDetailPage params={Promise.resolve({ id: 'r1' })} />
    </Suspense>
  );
}

describe('ReportDetailPage', () => {
  describe('in English', () => {
    it('shows the report with its observations and recommendations', async () => {
      mockUseReport.mockReturnValue(success(READY));
      await act(async () => {
        render(page());
      });

      expect(screen.getByRole('heading', { name: 'Report' })).toBeInTheDocument();
      expect(screen.getByText('Generated 1/1/2026, 5:14:11 PM')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /download pdf/i })).toHaveAttribute('href', '/api/reports/r1/pdf');
      expect(screen.getByText('Observations')).toBeInTheDocument();
      expect(screen.getByText('AI Recommendations')).toBeInTheDocument();
      expect(screen.getByText('High priority')).toBeInTheDocument();
    });

    it('says when the report is still being generated', async () => {
      mockUseReport.mockReturnValue(success({ ...READY, status: 'GENERATING' }));
      await act(async () => {
        render(page());
      });
      expect(screen.getByText('This report is still being generated.')).toBeInTheDocument();
    });
  });

  describe('language', () => {
    afterEach(() => clearSavedLanguage());

    it('renders the headings, date and buttons in Hindi, leaving AI text as sent', async () => {
      mockUseReport.mockReturnValue(success(READY));
      await renderInLanguage(page(), 'hi');

      expect(screen.getByRole('heading', { name: 'रिपोर्ट' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /सारी रिपोर्ट/ })).toHaveAttribute('href', '/reports');
      expect(screen.getByText('1/1/2026, 5:14:11 pm को बनी')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /PDF डाउनलोड करें/ })).toHaveAttribute('href', '/api/reports/r1/pdf');
      expect(screen.getByText('क्या देखा गया')).toBeInTheDocument();
      expect(screen.getByText('AI सुझाव')).toBeInTheDocument();
      expect(screen.getByText('आपके नतीजों के आधार पर आपके लिए सुझाव')).toBeInTheDocument();
      expect(screen.getByText('ज़्यादा ज़रूरी')).toBeInTheDocument();
      expect(screen.getByText('Your skin looks well rested.')).toBeInTheDocument();
      expect(screen.getByText('Drink water')).toBeInTheDocument();
    });

    it.each([
      ['FAILED', 'यह रिपोर्ट बनाते समय कुछ गड़बड़ हो गई।'],
      ['GENERATING', 'यह रिपोर्ट अभी बन रही है।'],
    ])('explains a %s report in Hindi', async (status, text) => {
      mockUseReport.mockReturnValue(success({ ...READY, status }));
      await renderInLanguage(page(), 'hi');
      expect(screen.getByText(text)).toBeInTheDocument();
    });

    it('shows not found in Hindi', async () => {
      mockUseReport.mockReturnValue(success(undefined));
      await renderInLanguage(page(), 'hi');
      expect(screen.getByRole('alert')).toHaveTextContent('रिपोर्ट नहीं मिली');
    });
  });
});
