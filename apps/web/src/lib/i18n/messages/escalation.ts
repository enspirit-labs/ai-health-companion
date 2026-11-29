// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026 with no changes.
// needs clinician review

import type { EscalationKind } from '@aidoctor/shared';

import type { Messages } from '../language-provider';

interface EmergencyNumber {
  number: string;
  label: string;
}

/**
 * The escalation card's heading and tap-to-call numbers. Unlike other screens,
 * the card picks its language from the fixed copy's own script (Hindi copy for
 * Hindi messages), not from the app's language switch.
 *
 * Numbers match the fixed copy in @aidoctor/shared: India 112 (emergency),
 * 108 (ambulance) and Tele-MANAS 14416 (free, 24/7 national mental-health line);
 * UAE 999 police / 998 ambulance; 112 across much of Europe; 911 in the US.
 * No other numbers are invented here. The Hindi card lists the Indian numbers
 * only, as the Hindi copy does.
 */
const en = {
  heading: {
    CRISIS: 'Please reach out for support now',
    EMERGENCY: 'This could be an emergency',
  } as Record<EscalationKind, string>,
  numbersLabel: 'Emergency numbers',
  numbers: {
    CRISIS: [
      { number: '112', label: 'India & Europe' },
      { number: '14416', label: 'Tele-MANAS, India' },
      { number: '999', label: 'UAE police' },
      { number: '998', label: 'UAE ambulance' },
      { number: '911', label: 'US' },
    ],
    EMERGENCY: [
      { number: '112', label: 'India & Europe' },
      { number: '108', label: 'India ambulance' },
      { number: '998', label: 'UAE ambulance' },
      { number: '999', label: 'UAE police' },
      { number: '911', label: 'US' },
    ],
  } as Record<EscalationKind, EmergencyNumber[]>,
};

export const escalationMessages: Messages<typeof en> = {
  en,
  hi: {
    heading: {
      CRISIS: 'कृपया अभी मदद लें',
      EMERGENCY: 'यह इमरजेंसी हो सकती है',
    },
    numbersLabel: 'आपातकालीन नंबर',
    numbers: {
      CRISIS: [
        { number: '112', label: 'आपातकाल' },
        { number: '14416', label: 'टेली-मानस' },
      ],
      EMERGENCY: [
        { number: '112', label: 'आपातकाल' },
        { number: '108', label: 'एम्बुलेंस' },
      ],
    },
  },
};
