import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.
// The product name "AI Health Companion" stays in English in every language.

const en = {
  badge: 'Personal wellness assessment, powered by AI',
  tagline: 'clarity without the clinic',
  description:
    'Guided wellness assessments for your face, eyes, skin, teeth, mobility, mind, and lifestyle. Tracking runs on your device; AI analysis only with your consent.',
  start: 'Start your wellness assessment',
  signIn: 'Sign in',
};

export const landingMessages: Messages<typeof en> = {
  en,
  hi: {
    badge: 'AI की मदद से आपकी अपनी वेलनेस जाँच',
    tagline: 'क्लिनिक जाए बिना, साफ़ समझ',
    description:
      'आपके चेहरे, आँखों, त्वचा, दाँतों, चलने-फिरने, मन और जीवनशैली के लिए गाइडेड वेलनेस जाँच। ट्रैकिंग आपके डिवाइस पर ही होती है; AI से विश्लेषण सिर्फ़ आपकी सहमति से।',
    start: 'अपनी वेलनेस जाँच शुरू करें',
    signIn: 'साइन इन करें',
  },
};
