import { render, screen } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';

import { ObservationsList } from './observations-list';

const OBSERVATIONS = [
  { label: 'darkCircles', value: 'हल्के काले घेरे दिख रहे हैं' },
  { label: 'averageReactionTime', value: '0.42s' },
  { label: 'someNewLabel', value: 'ठीक है' },
];

describe('ObservationsList', () => {
  afterEach(() => clearSavedLanguage());

  it('shows humanized English labels by default', () => {
    render(<ObservationsList observations={OBSERVATIONS} />);
    const terms = screen.getAllByRole('term').map((el) => el.textContent);
    expect(terms).toEqual(['Dark circles', 'Average reaction time', 'Some new label']);
  });

  it('shows Hindi labels in Hindi, values as sent, and English for an unknown label', async () => {
    await renderInLanguage(<ObservationsList observations={OBSERVATIONS} />, 'hi');
    const terms = screen.getAllByRole('term').map((el) => el.textContent);
    expect(terms).toEqual(['आँखों के नीचे काले घेरे', 'औसत रिएक्शन टाइम', 'Some new label']);
    expect(screen.getByText('हल्के काले घेरे दिख रहे हैं')).toBeInTheDocument();
    expect(screen.getByText('0.42s')).toBeInTheDocument();
  });
});
