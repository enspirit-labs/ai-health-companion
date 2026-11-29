import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026 with no changes.

const en = {
  banner:
    'Demo mode: the AI is running on a mock provider, so results and replies are sample content, not real AI output.',
};

export const mockModeMessages: Messages<typeof en> = {
  en,
  hi: {
    banner:
      'डेमो मोड: AI अभी नकली (mock) प्रोवाइडर पर चल रहा है, इसलिए नतीजे और जवाब सिर्फ़ नमूने हैं, असली AI के नहीं।',
  },
};
