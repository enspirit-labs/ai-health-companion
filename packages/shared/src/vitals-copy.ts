import type { OutputLanguage } from './output-language';
import type { VitalStatus } from './vitals-classify';
import type { SignalQualityLevel } from './vitals-signal-quality';

interface CopyRecommendation {
  title: string;
  detail: string;
}

export interface VitalsCopy {
  sourceCamera: string;
  sourceDevice: string;
  heartRate: (bpm: number) => string;
  breathingRate: (brpm: number) => string;
  relaxationLevel: (level: number) => string;
  bloodPressure: (systolic: number, diastolic: number) => string;
  oxygenSaturation: (pct: number) => string;
  status: Record<VitalStatus, string>;
  signalQuality: Record<SignalQualityLevel, string>;
  recommendations: {
    urgent: CopyRecommendation;
    retake: CopyRecommendation;
    checkAgain: CopyRecommendation;
    track: CopyRecommendation;
  };
}

/**
 * Fixed copy for the deterministic Vitals result. Never written by
 * the model, so it is the same whether or not the user allows an AI
 * explanation. Wellness wording only: no condition names (checked with
 * findConditionTerms in vitals-complete.test.ts).
 *
 * Hindi: AI-drafted; reviewed by a native Hindi speaker on 27 Nov 2026.
 */
export const VITALS_COPY: Record<OutputLanguage, VitalsCopy> = {
  en: {
    sourceCamera: 'measured by camera',
    sourceDevice: 'from your device',
    heartRate: (bpm) => `${Math.round(bpm)} bpm`,
    breathingRate: (brpm) => `${Math.round(brpm)} breaths/min`,
    relaxationLevel: (level) => `Level ${level} of 5 (beta)`,
    bloodPressure: (systolic, diastolic) => `${systolic}/${diastolic} mmHg`,
    oxygenSaturation: (pct) => `${pct}%`,
    status: {
      NORMAL: 'in the typical resting range',
      LOW: 'below the typical resting range',
      HIGH: 'above the typical resting range',
      OUT_OF_RANGE: 'unusual for a resting reading, so please retake the scan sitting still in good light',
      URGENT: 'well outside the typical range',
    },
    signalQuality: {
      GOOD: 'Good signal',
      FAIR: 'Fair signal',
      POOR: 'Poor signal',
    },
    recommendations: {
      urgent: {
        title: 'Seek medical care now',
        detail:
          'One of your readings is well outside the typical range. If you feel unwell, contact a doctor or emergency services now (India: 112).',
      },
      retake: {
        title: 'Retake the scan',
        detail: 'Sit still in good, even light for the full 60 seconds, with your forehead and cheeks visible.',
      },
      checkAgain: {
        title: 'Check again and talk to a doctor',
        detail:
          'Some readings are above or below the typical range. Recheck with a cuff or oximeter, and talk to a doctor if they stay that way.',
      },
      track: {
        title: 'Keep tracking',
        detail: 'Scan at the same time of day, at rest, to see how your readings change over time.',
      },
    },
  },
  hi: {
    sourceCamera: 'कैमरे से मापा गया',
    sourceDevice: 'आपके डिवाइस से',
    heartRate: (bpm) => `${Math.round(bpm)} धड़कन/मिनट`,
    breathingRate: (brpm) => `${Math.round(brpm)} साँसें/मिनट`,
    relaxationLevel: (level) => `5 में से स्तर ${level} (बीटा)`,
    bloodPressure: (systolic, diastolic) => `${systolic}/${diastolic} mmHg`,
    oxygenSaturation: (pct) => `${pct}%`,
    status: {
      NORMAL: 'आराम की आम सीमा में',
      LOW: 'आराम की आम सीमा से कम',
      HIGH: 'आराम की आम सीमा से ज़्यादा',
      OUT_OF_RANGE: 'आराम की रीडिंग के लिए असामान्य, इसलिए कृपया अच्छी रोशनी में स्थिर बैठकर दोबारा स्कैन करें',
      URGENT: 'आम सीमा से काफ़ी बाहर',
    },
    signalQuality: {
      GOOD: 'अच्छा सिग्नल',
      FAIR: 'ठीक-ठाक सिग्नल',
      POOR: 'कमज़ोर सिग्नल',
    },
    recommendations: {
      urgent: {
        title: 'अभी डॉक्टर से मदद लें',
        detail:
          'आपकी एक रीडिंग आम सीमा से काफ़ी बाहर है। अगर आपकी तबीयत ठीक नहीं लग रही, तो अभी डॉक्टर या आपातकालीन सेवा (112) से संपर्क करें।',
      },
      retake: {
        title: 'दोबारा स्कैन करें',
        detail: 'पूरे 60 सेकंड अच्छी, एक जैसी रोशनी में स्थिर बैठें, और आपका माथा व गाल दिखते रहें।',
      },
      checkAgain: {
        title: 'दोबारा जाँचें और डॉक्टर से बात करें',
        detail:
          'कुछ रीडिंग आम सीमा से ऊपर या नीचे हैं। कफ़ या ऑक्सीमीटर से दोबारा जाँचें, और अगर ऐसा बना रहे तो डॉक्टर से बात करें।',
      },
      track: {
        title: 'ट्रैक करते रहें',
        detail: 'अपने बदलाव देखने के लिए रोज़ एक ही समय पर, आराम की हालत में स्कैन करें।',
      },
    },
  },
};
