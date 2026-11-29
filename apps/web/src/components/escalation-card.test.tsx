import { render, screen, within } from '@testing-library/react';
import { ESCALATION_COPY, ESCALATION_COPY_HI } from '@aidoctor/shared';

import { EscalationCard } from './escalation-card';
import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';

function callLinks() {
  const list = within(screen.getByRole('alert')).getByRole('list', { name: 'Emergency numbers' });
  return within(list).getAllByRole('link');
}

describe('EscalationCard', () => {
  describe('crisis', () => {
    beforeEach(() => {
      render(<EscalationCard kind="CRISIS">{ESCALATION_COPY.CRISIS}</EscalationCard>);
    });

    it('shows the fixed crisis copy verbatim', () => {
      expect(screen.getByRole('alert')).toHaveTextContent(ESCALATION_COPY.CRISIS);
    });

    it('offers tap-to-call for the Indian emergency number and Tele-MANAS first', () => {
      const [first, second] = callLinks();
      expect(first).toHaveAttribute('href', 'tel:112');
      expect(first).toHaveTextContent('India & Europe');
      expect(second).toHaveAttribute('href', 'tel:14416');
      expect(second).toHaveTextContent('Tele-MANAS, India');
    });

    it('keeps the UAE and US numbers', () => {
      const hrefs = callLinks().map((link) => link.getAttribute('href'));
      expect(hrefs).toEqual(expect.arrayContaining(['tel:999', 'tel:998', 'tel:911']));
    });
  });

  describe('emergency', () => {
    beforeEach(() => {
      render(<EscalationCard kind="EMERGENCY">{ESCALATION_COPY.EMERGENCY}</EscalationCard>);
    });

    it('offers tap-to-call for the Indian emergency number and ambulance first', () => {
      const [first, second] = callLinks();
      expect(first).toHaveAttribute('href', 'tel:112');
      expect(second).toHaveAttribute('href', 'tel:108');
      expect(second).toHaveTextContent('India ambulance');
    });

    it('does not offer the mental-health line for a medical emergency', () => {
      const hrefs = callLinks().map((link) => link.getAttribute('href'));
      expect(hrefs).not.toContain('tel:14416');
    });
  });

  it('gives every number its own link, with no duplicates', () => {
    render(<EscalationCard kind="CRISIS">{ESCALATION_COPY.CRISIS}</EscalationCard>);
    const hrefs = callLinks().map((link) => link.getAttribute('href'));
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  // the Hindi copy gets a Hindi card with the Indian numbers only.
  describe('Hindi', () => {
    function hindiLinks() {
      const list = within(screen.getByRole('alert')).getByRole('list', { name: 'आपातकालीन नंबर' });
      return within(list).getAllByRole('link');
    }

    it('shows a Hindi crisis card with 112 and Tele-MANAS, marked as Hindi', () => {
      render(<EscalationCard kind="CRISIS">{ESCALATION_COPY_HI.CRISIS}</EscalationCard>);

      const alert = screen.getByRole('alert');
      expect(alert).toHaveAttribute('lang', 'hi');
      expect(alert).toHaveTextContent('कृपया अभी मदद लें');
      expect(hindiLinks().map((link) => link.getAttribute('href'))).toEqual(['tel:112', 'tel:14416']);
    });

    it('shows a Hindi emergency card with 112 and the 108 ambulance', () => {
      render(<EscalationCard kind="EMERGENCY">{ESCALATION_COPY_HI.EMERGENCY}</EscalationCard>);

      expect(screen.getByRole('alert')).toHaveTextContent('यह इमरजेंसी हो सकती है');
      expect(hindiLinks().map((link) => link.getAttribute('href'))).toEqual(['tel:112', 'tel:108']);
    });

    it('keeps the English card unmarked', () => {
      render(<EscalationCard kind="CRISIS">{ESCALATION_COPY.CRISIS}</EscalationCard>);
      expect(screen.getByRole('alert')).not.toHaveAttribute('lang');
    });
  });

  it('follows the copy, not the app language: English copy keeps the English card in Hindi mode', async () => {
    await renderInLanguage(<EscalationCard kind="CRISIS">{ESCALATION_COPY.CRISIS}</EscalationCard>, 'hi');
    expect(screen.getByText('Please reach out for support now')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Emergency numbers' })).toBeInTheDocument();
    clearSavedLanguage();
  });
});
