import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import HomePage from './page';

// Expected copy is the "After" column of the content table. The
// ticket keeps "wellness" in descriptive copy, including the CTA label.
describe('HomePage', () => {
  describe('hero section copy', () => {
    it('h1 reads "AI Health" plain with "Companion" in the gradient italic span', () => {
      render(<HomePage />);
      const h1 = screen.getByRole('heading', { level: 1 });
      expect(h1).toHaveTextContent(/^AI Health Companion$/);
      expect(within(h1).getByText('Companion')).toHaveClass('text-gradient-enspirit', 'italic');
    });

    it('CTA primary button links to /signup with the retained wellness label', () => {
      render(<HomePage />);
      const ctaLink = screen.getByRole('link', { name: 'Start your wellness assessment' });
      expect(ctaLink).toHaveAttribute('href', '/signup');
    });

    it('hero badge reflects individual framing, not corporate framing', () => {
      render(<HomePage />);
      expect(
        screen.getByText(/Personal wellness assessment, powered by AI/i),
      ).toBeInTheDocument();
    });

    it('no old corporate copy remains in the rendered hero', () => {
      render(<HomePage />);
      expect(screen.queryByText(/AI Doc for/i)).toBeNull();
      expect(screen.queryByText(/Corporates/i)).toBeNull();
      expect(screen.queryByText(/for teams/i)).toBeNull();
    });

    it('says AI analysis needs consent, and lists no switched-off assessment', () => {
      render(<HomePage />);
      const hero = screen.getByText(/Guided wellness assessments/);
      expect(hero).toHaveTextContent(/AI analysis only with your consent/);
      expect(hero).not.toHaveTextContent(/entirely in your browser/i);
      expect(hero).not.toHaveTextContent(/voice/i);
    });
  });

  describe('language', () => {
    afterEach(() => {
      clearSavedLanguage();
    });

    it('renders in English by default', () => {
      render(<HomePage />);
      expect(screen.getByText('clarity without the clinic')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    });

    it('renders the hero in Hindi when Hindi is the saved language, keeping the product name in English', async () => {
      await renderInLanguage(<HomePage />, 'hi');
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^AI Health Companion$/);
      expect(screen.getByText('AI की मदद से आपकी अपनी वेलनेस जाँच')).toBeInTheDocument();
      expect(screen.getByText('क्लिनिक जाए बिना, साफ़ समझ')).toBeInTheDocument();
      expect(screen.getByText(/AI से विश्लेषण सिर्फ़ आपकी सहमति से/)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'अपनी वेलनेस जाँच शुरू करें' })).toHaveAttribute('href', '/signup');
      expect(screen.getByRole('link', { name: 'साइन इन करें' })).toHaveAttribute('href', '/login');
      expect(screen.queryByText('clarity without the clinic')).not.toBeInTheDocument();
    });

    it('switches from English to Hindi when the reader picks हिन्दी on the landing page', async () => {
      await renderInLanguage(<HomePage />, 'en');
      await userEvent.click(screen.getByRole('button', { name: 'हिन्दी' }));
      expect(screen.getByRole('link', { name: 'अपनी वेलनेस जाँच शुरू करें' })).toBeInTheDocument();
    });
  });
});
