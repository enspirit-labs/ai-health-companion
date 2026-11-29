import { HEALTH_PROFILE_QUESTION_COPY, type HealthProfileQuestionKey } from '@aidoctor/shared';

import {
  BLOOD_GROUP_LABELS,
  DIET_TYPE_LABELS,
  EXERCISE_LEVEL_LABELS,
  GENDER_LABELS,
} from '@/lib/health-profile/labels';

import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 26 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.

/**
 * The health-profile onboarding flow. English question and option text is the
 * shared package's / labels.ts's own copy, so English never drifts from it;
 * Hindi is keyed by the same question keys and option values.
 */
const en = {
  title: 'Health profile',
  description: 'Used to personalize your results and flag anything worth a closer look.',
  loadError: 'Could not load your health profile.',
  loading: 'Loading…',
  complete: "All set! Let's pick your first assessment…",
  intro: {
    welcome: (firstName?: string) => (firstName ? `Welcome, ${firstName}` : 'Welcome'),
    body: "Let's build your health profile to personalize your results.",
    duration: '~2 min',
    privacy: 'Private & skippable',
    start: "Let's get started",
  },
  skip: 'Skip',
  finish: 'Finish',
  placeholders: {
    age: 'Age',
    cm: 'cm',
    kg: 'kg',
    hours: 'hours',
    list: 'Separate multiple with commas',
    name: 'Name',
    relationship: 'Relationship',
    phone: 'Phone number',
  },
  questions: HEALTH_PROFILE_QUESTION_COPY as Record<HealthProfileQuestionKey, string>,
  genders: GENDER_LABELS,
  bloodGroups: BLOOD_GROUP_LABELS,
  exerciseLevels: EXERCISE_LEVEL_LABELS,
  dietTypes: DIET_TYPE_LABELS,
};

export const onboardingMessages: Messages<typeof en> = {
  en,
  hi: {
    title: 'हेल्थ प्रोफ़ाइल',
    description: 'इससे आपके नतीजे आपके हिसाब से बनते हैं, और जिन बातों पर ध्यान देना अच्छा रहेगा, वे सामने आती हैं।',
    loadError: 'आपकी हेल्थ प्रोफ़ाइल लोड नहीं हो सकी।',
    loading: 'लोड हो रहा है…',
    complete: 'सब तैयार! चलिए, आपकी पहली जाँच चुनते हैं…',
    intro: {
      welcome: (firstName?: string) => (firstName ? `स्वागत है, ${firstName}` : 'स्वागत है'),
      body: 'चलिए, आपकी हेल्थ प्रोफ़ाइल बनाते हैं, ताकि नतीजे आपके हिसाब से हों।',
      duration: '~2 मिनट',
      privacy: 'प्राइवेट है, सवाल स्किप भी कर सकते हैं',
      start: 'चलिए शुरू करें',
    },
    skip: 'स्किप करें',
    finish: 'पूरा करें',
    placeholders: {
      age: 'उम्र',
      cm: 'सेमी',
      kg: 'किलो',
      hours: 'घंटे',
      list: 'एक से ज़्यादा हों तो कॉमा (,) से अलग करें',
      name: 'नाम',
      relationship: 'रिश्ता',
      phone: 'फ़ोन नंबर',
    },
    questions: {
      age: 'आपकी उम्र कितनी है?',
      gender: 'आपका जेंडर क्या है?',
      heightCm: 'आपकी लंबाई कितनी है (सेमी में)?',
      weightKg: 'आपका वज़न कितना है (किलो में)?',
      bloodGroup: 'क्या आपको अपना ब्लड ग्रुप पता है?',
      exerciseLevel: 'आम तौर पर आप कितने एक्टिव रहते हैं?',
      dietType: 'आपकी डाइट किस तरह की है?',
      sleepHours: 'आम तौर पर आप रात में कितने घंटे सोते हैं?',
      smoking: 'क्या आप अभी स्मोकिंग करते हैं?',
      alcohol: 'क्या आप शराब पीते हैं?',
      existingConditions: 'क्या आपको पहले से कोई स्वास्थ्य समस्या है? (हो तो लिखें, नहीं तो स्किप करें)',
      medications: 'क्या आप अभी कोई दवा ले रहे हैं? (हो तो लिखें, नहीं तो स्किप करें)',
      allergies: 'क्या आपको किसी चीज़ से एलर्जी है? (हो तो लिखें, नहीं तो स्किप करें)',
      emergencyContact: 'आख़िर में, इमरजेंसी में हम किससे संपर्क करें?',
    },
    genders: {
      MALE: 'पुरुष',
      FEMALE: 'महिला',
      NON_BINARY: 'नॉन-बाइनरी',
      PREFER_NOT_TO_SAY: 'नहीं बताना चाहते',
    },
    bloodGroups: {
      A_POS: 'A+',
      A_NEG: 'A−',
      B_POS: 'B+',
      B_NEG: 'B−',
      AB_POS: 'AB+',
      AB_NEG: 'AB−',
      O_POS: 'O+',
      O_NEG: 'O−',
      UNKNOWN: 'मुझे नहीं पता',
    },
    exerciseLevels: {
      SEDENTARY: 'ज़्यादातर बैठे रहते हैं (कसरत बहुत कम या नहीं)',
      LIGHT: 'हल्की (हफ़्ते में 1-2 दिन)',
      MODERATE: 'ठीक-ठाक (हफ़्ते में 3-4 दिन)',
      ACTIVE: 'एक्टिव (हफ़्ते में 5-6 दिन)',
      ATHLETE: 'एथलीट (रोज़ कड़ी ट्रेनिंग)',
    },
    dietTypes: {
      OMNIVORE: 'नॉन-वेज (सब कुछ खाते हैं)',
      VEGETARIAN: 'वेजिटेरियन',
      VEGAN: 'वीगन (दूध-दही भी नहीं)',
      PESCATARIAN: 'वेज के साथ मछली',
      KETO: 'कीटो',
      OTHER: 'अन्य',
    },
  },
};
