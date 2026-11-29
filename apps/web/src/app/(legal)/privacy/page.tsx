import type { Metadata } from 'next';

import { LocalizedLegalPage } from '@/components/legal/legal-page';

// Reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes. A separate legal review is still due before wider release.
// The page text, English and Hindi, lives in lib/i18n/messages/legal.tsx.

export const metadata: Metadata = { title: 'Privacy' };

export default function PrivacyPage() {
  return <LocalizedLegalPage page="privacy" />;
}
