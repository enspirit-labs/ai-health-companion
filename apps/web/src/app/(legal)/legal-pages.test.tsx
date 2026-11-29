import { render, screen, within } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';

import PrivacyPage from './privacy/page';
import TermsPage from './terms/page';

describe('PrivacyPage', () => {
  it('has a level-1 heading, the last-updated date and the main sections', () => {
    render(<PrivacyPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByText(/Last updated: 27 October 2026/)).toBeInTheDocument();
    for (const name of ['Who we are', 'What data we handle', 'Who processes it', 'Your choices', 'How long we keep it', 'Your rights', 'Contact']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
  });

  it('names Anthropic (USA) and the India hosting', () => {
    render(<PrivacyPage />);

    const section = screen.getByRole('region', { name: 'Who processes it' });
    expect(within(section).getByText(/Anthropic, in the USA/)).toBeInTheDocument();
    expect(within(section).getByText(/currently in India/)).toBeInTheDocument();
  });

  it('explains the Vitals Scan: video stays on the device, which numbers are stored and sent, not a medical reading', () => {
    render(<PrivacyPage />);

    const section = screen.getByRole('region', { name: 'Vitals Scan' });
    expect(within(section).getByText(/processed on your device and never uploaded/)).toBeInTheDocument();
    expect(within(section).getByText(/heart rate, breathing rate, relaxation level/)).toBeInTheDocument();
    expect(within(section).getByText(/only if you choose/)).toBeInTheDocument();
    expect(within(section).getByText(/not a medical measurement/)).toBeInTheDocument();
  });

  it('has the Vitals Scan section in Hindi too', async () => {
    await renderInLanguage(<PrivacyPage />, 'hi');

    expect(screen.getByRole('heading', { level: 2, name: 'वाइटल्स स्कैन' })).toBeInTheDocument();
    clearSavedLanguage();
  });

  it('says export and account deletion are available in Your data', () => {
    render(<PrivacyPage />);

    expect(screen.getByRole('link', { name: /Your data/ })).toHaveAttribute('href', '/settings/data');
    expect(screen.getByText(/download a copy of your data/)).toBeInTheDocument();
  });

  it('states the 30-day raw media retention and that scores and reports are kept', () => {
    render(<PrivacyPage />);

    const section = screen.getByRole('region', { name: 'How long we keep it' });
    expect(within(section).getByText(/deleted automatically 30\s+days after/)).toBeInTheDocument();
    expect(within(section).getByText(/scores and reports are kept/)).toBeInTheDocument();
  });

  it('links to the privacy settings page', () => {
    render(<PrivacyPage />);

    expect(screen.getByRole('link', { name: /Settings.*Privacy/ })).toHaveAttribute('href', '/settings/privacy');
  });

  describe('contact', () => {
    const original = process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL;
    afterEach(() => {
      if (original === undefined) delete process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL;
      else process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL = original;
    });

    it('shows a generic sentence and no mailto link when no email is configured', () => {
      delete process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL;
      render(<PrivacyPage />);

      expect(screen.getByText(/Ask the Enspirit team who gave you access/)).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /@/ })).not.toBeInTheDocument();
    });

    it('renders a mailto link when an email is configured', () => {
      process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL = 'privacy@example.test';
      render(<PrivacyPage />);

      expect(screen.getByRole('link', { name: 'privacy@example.test' })).toHaveAttribute(
        'href',
        'mailto:privacy@example.test',
      );
    });
  });
});

describe('TermsPage', () => {
  it('has a level-1 heading, the last-updated date and the main sections', () => {
    render(<TermsPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Terms of use' })).toBeInTheDocument();
    expect(screen.getByText(/Last updated: 27 October 2026/)).toBeInTheDocument();
    for (const name of ['Acceptable use', 'Wellness only, not medical advice', 'Limits of the AI', 'Availability', 'Liability']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
  });

  it('has no unfinished governing-law placeholder', () => {
    render(<TermsPage />);

    expect(screen.queryByRole('heading', { level: 2, name: 'Governing law' })).not.toBeInTheDocument();
    expect(screen.queryByText(/To be confirmed/)).not.toBeInTheDocument();
  });

  it('repeats the emergency line and links to the privacy page', () => {
    render(<TermsPage />);

    expect(screen.getByText(/contact your local emergency services/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy page' })).toHaveAttribute('href', '/privacy');
  });
});

describe('legal pages in Hindi', () => {
  afterEach(clearSavedLanguage);

  it('renders the privacy page in Hindi, with links, numbers and names unchanged', async () => {
    await renderInLanguage(<PrivacyPage />, 'hi');

    expect(screen.getByRole('heading', { level: 1, name: 'प्राइवेसी' })).toBeInTheDocument();
    expect(screen.getByText('अंतिम अपडेट: 27 अक्टूबर 2026')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'इस पेज पर' })).toBeInTheDocument();

    const processors = screen.getByRole('region', { name: 'इसे कौन प्रोसेस करता है' });
    expect(within(processors).getByText(/Anthropic, अमेरिका \(USA\) में/)).toBeInTheDocument();
    expect(within(processors).getByText(/फ़िलहाल भारत में है/)).toBeInTheDocument();
    expect(within(processors).getByText(/Chrome के लिए Google, Safari के लिए Apple/)).toBeInTheDocument();

    const retention = screen.getByRole('region', { name: 'हम इसे कितने समय तक रखते हैं' });
    expect(within(retention).getByText(/पूरा होने के 30 दिन बाद अपने-आप डिलीट/)).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /सेटिंग्स.*प्राइवेसी/ })).toHaveAttribute('href', '/settings/privacy');
    expect(screen.getByRole('link', { name: /सेटिंग्स.*आपका डेटा/ })).toHaveAttribute('href', '/settings/data');
    expect(screen.getByRole('heading', { level: 2, name: 'संपर्क' })).toBeInTheDocument();
    expect(screen.queryByText('Who we are')).not.toBeInTheDocument();
  });

  it('renders the terms page in Hindi, keeping the emergency line and the privacy link', async () => {
    await renderInLanguage(<TermsPage />, 'hi');

    expect(screen.getByRole('heading', { level: 1, name: 'इस्तेमाल की शर्तें' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'सिर्फ़ वेलनेस के लिए, मेडिकल सलाह नहीं' })).toBeInTheDocument();
    expect(screen.getByText('आपात स्थिति में, अपनी स्थानीय आपातकालीन सेवाओं से संपर्क करें।')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'प्राइवेसी पेज' })).toHaveAttribute('href', '/privacy');
    expect(screen.queryByText('Acceptable use')).not.toBeInTheDocument();
  });

  it('shows the contact line in Hindi, with the configured email unchanged', async () => {
    const original = process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL;
    process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL = 'privacy@example.test';
    try {
      await renderInLanguage(<TermsPage />, 'hi');
      expect(screen.getByRole('link', { name: 'privacy@example.test' })).toHaveAttribute('href', 'mailto:privacy@example.test');
      expect(screen.getByText(/पर ईमेल करें।/)).toBeInTheDocument();
    } finally {
      if (original === undefined) delete process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL;
      else process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL = original;
    }
  });

  it('stays in English when English is chosen', async () => {
    await renderInLanguage(<PrivacyPage />, 'en');

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByText(/Last updated: 27 October 2026/)).toBeInTheDocument();
    expect(screen.queryByText('प्राइवेसी')).not.toBeInTheDocument();
  });
});
