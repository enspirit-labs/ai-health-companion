import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 26 Nov 2026 with no changes.
// The English is a first draft awaiting clinician review; the Hindi follows it.

export type TechniqueFeature = 'streak' | 'goals' | 'weeklyActions' | 'dailyGames' | 'coach';

export interface Technique {
  /** Behaviour change technique, named per the BCT Taxonomy v1 (Michie et al., 2013). */
  name: string;
  why: string;
  limits: string;
}

const en = {
  whyThis: 'Why this?',
  technique: 'Technique: ',
  limits: 'Limits: ',
  techniques: {
    streak: {
      name: 'Self-monitoring of behaviour (BCT 2.3)',
      why: 'Seeing a count of the days you checked in makes your own habit easier to notice.',
      limits:
        'A count can start to feel like pressure. Missing a day is normal, so one missed day will not end your streak, and your total active days never reset.',
    },
    goals: {
      name: 'Goal setting (BCT 1.1)',
      why: 'Choosing a small goal for yourself gives your week a clear direction.',
      limits:
        'Goals only help when they feel doable. Too big a goal can be discouraging, so you can change or drop it at any time.',
    },
    weeklyActions: {
      name: 'Action planning (BCT 1.4)',
      why: 'Deciding what you will do, and when, makes it easier to follow through.',
      limits: 'A plan is a starting point, not a test. Plans often need adjusting, and skipping one is fine.',
    },
    dailyGames: {
      name: 'Prompts and cues (BCT 7.1)',
      why: 'A short daily puzzle is a friendly reminder to come back and check in.',
      limits:
        'The games are for fun and a reminder only. They are not a health exercise and do not measure anything about your health.',
    },
    coach: {
      name: 'Instruction on how to perform the behaviour (BCT 4.1)',
      why: 'The coach gives general, practical ideas for everyday habits such as sleep, movement and food.',
      limits:
        'The coach is an AI and can be wrong. It is not medical advice and it does not know your full history. For health concerns, talk to a clinician, and in an emergency call your local emergency number.',
    },
  } as Record<TechniqueFeature, Technique>,
};

export const techniqueMessages: Messages<typeof en> = {
  en,
  hi: {
    whyThis: 'यह क्यों?',
    technique: 'तरीका: ',
    limits: 'सीमाएँ: ',
    techniques: {
      streak: {
        name: 'अपने व्यवहार पर खुद नज़र रखना (BCT 2.3)',
        why: 'आपने कितने दिन चेक-इन किया, यह गिनती देखकर अपनी आदत पर ध्यान देना आसान होता है।',
        limits:
          'गिनती कभी-कभी दबाव जैसी लग सकती है। कोई दिन छूट जाना आम बात है, इसलिए एक दिन छूटने से आपकी स्ट्रीक खत्म नहीं होगी, और आपके कुल एक्टिव दिन कभी शून्य नहीं होते।',
      },
      goals: {
        name: 'लक्ष्य तय करना (BCT 1.1)',
        why: 'अपने लिए एक छोटा लक्ष्य चुनने से आपके हफ़्ते को एक साफ़ दिशा मिलती है।',
        limits:
          'लक्ष्य तभी मदद करते हैं जब वे आपको मुमकिन लगें। बहुत बड़ा लक्ष्य हिम्मत तोड़ सकता है, इसलिए आप उसे कभी भी बदल या छोड़ सकते हैं।',
      },
      weeklyActions: {
        name: 'काम की योजना बनाना (BCT 1.4)',
        why: 'क्या करेंगे और कब करेंगे, यह पहले तय कर लेने से उसे पूरा करना आसान होता है।',
        limits: 'योजना एक शुरुआत है, कोई परीक्षा नहीं। योजनाएँ अक्सर बदलनी पड़ती हैं, और कोई एक छोड़ देना भी ठीक है।',
      },
      dailyGames: {
        name: 'याद दिलाने वाले संकेत (BCT 7.1)',
        why: 'रोज़ की एक छोटी पहेली आपको वापस आकर चेक-इन करने की दोस्ताना याद दिलाती है।',
        limits:
          'ये गेम सिर्फ़ मज़े और याद दिलाने के लिए हैं। ये सेहत की कोई एक्सरसाइज़ नहीं हैं और आपकी सेहत के बारे में कुछ भी नहीं मापते।',
      },
      coach: {
        name: 'आदत कैसे अपनाएँ, इसकी सलाह (BCT 4.1)',
        why: 'कोच नींद, चलने-फिरने और खाने जैसी रोज़ की आदतों के लिए सामान्य, काम के सुझाव देता है।',
        limits:
          'कोच एक AI है और गलत भी हो सकता है। यह डॉक्टरी सलाह नहीं है और इसे आपकी पूरी सेहत की जानकारी नहीं है। सेहत की किसी चिंता के लिए डॉक्टर से बात करें, और इमरजेंसी में अपने इलाके का इमरजेंसी नंबर (भारत में 112) मिलाएँ।',
      },
    },
  },
};
