import { WELLNESS_DISCLAIMER } from '@aidoctor/shared';

import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 26 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.

const en = {
  errorTitle: 'Something went wrong',
  errorDescription: 'Please try again in a moment.',
  retry: 'Try again',
  loading: 'Loading…',
  back: 'Dashboard',
  nav: {
    '/dashboard': { label: 'Dashboard', shortLabel: 'Home' },
    '/assessments': { label: 'Assessments', shortLabel: 'Assess' },
    '/reports': { label: 'Reports', shortLabel: 'Reports' },
    '/recommendations': { label: 'Recommendations', shortLabel: 'Guidance' },
  } as Record<string, { label: string; shortLabel: string }>,
  chatWithCoach: 'Chat with a Coach',
  account: 'Account',
  menu: { admin: 'Admin', goals: 'My goals', privacySettings: 'Privacy settings', data: 'Your data', signOut: 'Sign out' },
  goToDashboard: 'AI Health Companion, go to dashboard',
  privacy: 'Privacy',
  terms: 'Terms',
  disclaimer: WELLNESS_DISCLAIMER,
};

export const commonMessages: Messages<typeof en> = {
  en,
  hi: {
    errorTitle: 'कुछ गड़बड़ हो गई',
    errorDescription: 'कृपया थोड़ी देर में फिर से कोशिश करें।',
    retry: 'फिर से कोशिश करें',
    loading: 'लोड हो रहा है…',
    back: 'डैशबोर्ड',
    nav: {
      '/dashboard': { label: 'डैशबोर्ड', shortLabel: 'होम' },
      '/assessments': { label: 'जाँच', shortLabel: 'जाँच' },
      '/reports': { label: 'रिपोर्ट', shortLabel: 'रिपोर्ट' },
      '/recommendations': { label: 'सुझाव', shortLabel: 'सुझाव' },
    },
    chatWithCoach: 'कोच से बात करें',
    account: 'खाता',
    menu: { admin: 'एडमिन', goals: 'मेरे लक्ष्य', privacySettings: 'प्राइवेसी सेटिंग्स', data: 'आपका डेटा', signOut: 'साइन आउट' },
    goToDashboard: 'AI Health Companion, डैशबोर्ड पर जाएँ',
    privacy: 'प्राइवेसी',
    terms: 'शर्तें',
    disclaimer:
      'यह ऐप सेहत से जुड़ी जानकारी देता है, बीमारी की पहचान (डायग्नोसिस) नहीं। सेहत से जुड़ी किसी भी चिंता के लिए किसी योग्य डॉक्टर से मिलें।',
  },
};
