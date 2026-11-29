import {
  ASSESSMENT_DESCRIPTIONS,
  ASSESSMENT_LABELS,
  WELLNESS_DIMENSION_LABELS,
  WELLNESS_SIGNAL_LABELS,
  type AssessmentType,
  type RiskLevel,
  type WellnessDimensionKey,
} from '@aidoctor/shared';

import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 26 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.
//
// Names that come from constant maps in @aidoctor/shared, keyed the same way.
// English is the shared map itself, so it can never drift from the server or PDFs.

const en = {
  assessmentLabels: ASSESSMENT_LABELS as Record<AssessmentType, string>,
  assessmentDescriptions: ASSESSMENT_DESCRIPTIONS as Record<AssessmentType, string>,
  dimensionLabels: WELLNESS_DIMENSION_LABELS as Record<WellnessDimensionKey, string>,
  /** Wellness signals, never risk grades (see packages/shared/src/wellness-signal.ts). */
  wellnessSignals: WELLNESS_SIGNAL_LABELS as Record<RiskLevel, string>,
};

export const wellnessLabelMessages: Messages<typeof en> = {
  en,
  hi: {
    assessmentLabels: {
      FACE: 'चेहरे की जाँच',
      EYE: 'आँखों की जाँच',
      HAIR: 'बालों की जाँच',
      SKIN: 'त्वचा की जाँच',
      TEETH: 'दाँतों की जाँच',
      TONGUE: 'जीभ की जाँच',
      VOICE: 'आवाज़ की जाँच',
      WALKING: 'चाल की जाँच',
      POSTURE: 'पोस्चर की जाँच',
      HAND_COORDINATION: 'हाथों का तालमेल',
      MEMORY: 'याददाश्त टेस्ट',
      SQUATS: 'स्क्वैट्स टेस्ट',
      MENTAL_WELLNESS: 'मन की सेहत के सवाल',
      LIFESTYLE: 'लाइफ़स्टाइल की जाँच',
      // AI-drafted; reviewed by a native Hindi speaker on 27 Nov 2026.
      VITALS: 'वाइटल्स स्कैन',
    },
    assessmentDescriptions: {
      FACE: 'त्वचा की बनावट, आँखों के नीचे का हिस्सा और आप कितने तरोताज़ा दिखते हैं।',
      EYE: 'आँखों की हरकत, लाली, आँखों के नीचे का हिस्सा और स्क्रीन देखने की आदतें।',
      HAIR: 'अलग-अलग तरफ़ से ली गई फ़ोटो से चमक, बनावट, बालों का टूटना और स्कैल्प की देखभाल।',
      SKIN: 'रंगत कितनी एक-सी है, बनावट, रूखापन और स्किनकेयर की आदतें।',
      TEETH: 'बताए गए तरीके से ली गई फ़ोटो से दाँतों का रंग, ऊपर के दाग और मुस्कान की बनावट।',
      TONGUE: 'रंग, परत और नमी।',
      VOICE: 'बोलने की रफ़्तार, आवाज़ कितनी साफ़ है और उसमें कितना जोश है।',
      WALKING: 'चलते हुए वीडियो से चलने की रफ़्तार, कदमों की लय और पोस्चर।',
      POSTURE: 'सामने और बगल से ली गई फ़ोटो से सिर और कंधों की स्थिति की आदतें।',
      HAND_COORDINATION: 'रिएक्शन की रफ़्तार, टाइमिंग कितनी एक-सी है और टैप कितने सही हैं।',
      MEMORY: 'पैटर्न याद रखना, नंबर याद रखना और ध्यान के टेस्ट।',
      SQUATS: 'टाइमर वाले स्क्वैट्स टेस्ट से गिनती, कितना नीचे गए और रफ़्तार कितनी एक-सी रही।',
      MENTAL_WELLNESS: 'मूड, तनाव, बर्नआउट, नींद और फ़ोकस पर सवाल।',
      LIFESTYLE: 'कसरत, पानी पीने, खान-पान और नींद की आदतों पर सवाल।',
      // AI-drafted; reviewed by a native Hindi speaker on 27 Nov 2026.
      VITALS: 'आपके फ़ोन पर 60 सेकंड के चेहरे के स्कैन से आराम की हालत में दिल की धड़कन, साँस और रिलैक्सेशन।',
    },
    dimensionLabels: {
      skin: 'त्वचा',
      mentalWellness: 'तनाव और मन की सेहत',
      hair: 'बाल',
      tongue: 'जीभ',
      posture: 'पोस्चर',
      squats: 'स्क्वैट्स',
      handCoordination: 'हाथों का तालमेल',
      walking: 'चाल',
      teeth: 'दाँत',
      lifestyle: 'लाइफ़स्टाइल',
      face: 'चेहरा',
      eye: 'आँखें',
      voice: 'आवाज़',
      memory: 'याददाश्त',
      // AI-drafted; reviewed by a native Hindi speaker on 27 Nov 2026.
      vitals: 'वाइटल्स',
    },
    wellnessSignals: {
      LOW: 'सही राह पर',
      MODERATE: 'सही राह पर',
      ELEVATED: 'एक नज़र डालें',
      HIGH: 'किसी से बात करें',
    },
  },
};
