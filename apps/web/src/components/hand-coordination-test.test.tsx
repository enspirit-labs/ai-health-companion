import { fireEvent, render, screen } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { HandCoordinationTest } from './hand-coordination-test';

describe('HandCoordinationTest', () => {
  describe('before starting', () => {
    it('explains the practice and scored rounds', () => {
      render(<HandCoordinationTest isSubmitting={false} onComplete={jest.fn()} />);

      expect(screen.getByText('Hand coordination check')).toBeInTheDocument();
      expect(screen.getByText(/The first 2 rounds are practice; your score is based on the 11 rounds/)).toBeInTheDocument();
    });
  });

  describe('once started', () => {
    it('labels the first round as practice', () => {
      render(<HandCoordinationTest isSubmitting={false} onComplete={jest.fn()} />);

      fireEvent.click(screen.getByRole('button', { name: 'Start' }));

      expect(screen.getByText('Round 1 of 13 (practice)')).toBeInTheDocument();
    });
  });

  describe('in Hindi', () => {
    afterEach(() => {
      clearSavedLanguage();
    });

    it('gives the instructions and round counter in Hindi', async () => {
      await renderInLanguage(<HandCoordinationTest isSubmitting={false} onComplete={jest.fn()} />, 'hi');

      expect(screen.getByText('हाथों के तालमेल का टेस्ट')).toBeInTheDocument();
      expect(screen.getByText(/पहले 2 राउंड प्रैक्टिस के हैं; आपका स्कोर उसके बाद के 11 राउंड/)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'शुरू करें' }));

      expect(screen.getByText('राउंड 1 / 13 (प्रैक्टिस)')).toBeInTheDocument();
    });
  });
});
