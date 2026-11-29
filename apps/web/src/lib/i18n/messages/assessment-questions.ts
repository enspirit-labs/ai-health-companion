// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names. Mood,
// stress and worry questions stay gentle and non-clinical.

import type { AssessmentType, QuestionnaireQuestionDto } from '@aidoctor/shared';

import { DEFAULT_LANGUAGE, type Language } from '../language';
import { messagesFor, type Messages } from '../language-provider';
import { dailyPulseMessages } from './daily-pulse';

interface QuestionText {
  prompt: string;
  /** Option labels by option value; values themselves are never translated. */
  options: Record<string, string>;
}

type QuestionTexts = Partial<Record<AssessmentType, Record<string, QuestionText>>>;

/**
 * The full questionnaire assessments, by assessment type and question key.
 * Question text comes from the API (seeded in apps/api/prisma/seed.ts); the
 * English here mirrors that seed copy only as the reference for each
 * translation. English screens always show the server's own text — see
 * localizeQuestion.
 */
const en: QuestionTexts = {
  LIFESTYLE: {
    exerciseDaysPerWeek: { prompt: 'How many days per week do you exercise?', options: {} },
    waterGlassesPerDay: { prompt: 'How many glasses of water do you drink per day?', options: {} },
    dietQuality: {
      prompt: 'How would you rate the overall quality of your diet?',
      options: { poor: 'Poor', fair: 'Fair', good: 'Good', excellent: 'Excellent' },
    },
    smokes: { prompt: 'Do you currently smoke?', options: {} },
    alcoholFrequency: {
      prompt: 'How often do you drink alcohol?',
      options: { never: 'Never', occasionally: 'Occasionally', weekly: 'Weekly', daily: 'Daily' },
    },
    sleepHoursPerNight: { prompt: 'On average, how many hours do you sleep per night?', options: {} },
  },
  MENTAL_WELLNESS: {
    // The five Daily Pulse questions are the same server questions; their copy lives in daily-pulse.ts.
    ...dailyPulseMessages.en.questions,
    copingConfidence: {
      prompt: 'On a scale of 1-5, how confident do you feel in your ability to handle daily stress?',
      options: {},
    },
  },
};

export const assessmentQuestionMessages: Messages<QuestionTexts> = {
  en,
  hi: {
    LIFESTYLE: {
      exerciseDaysPerWeek: { prompt: 'आप हफ़्ते में कितने दिन कसरत करते हैं?', options: {} },
      waterGlassesPerDay: { prompt: 'आप दिन में कितने गिलास पानी पीते हैं?', options: {} },
      dietQuality: {
        prompt: 'कुल मिलाकर आपका खान-पान कैसा है?',
        options: { poor: 'ख़राब', fair: 'ठीक-ठाक', good: 'अच्छा', excellent: 'बहुत अच्छा' },
      },
      smokes: { prompt: 'क्या आप आजकल धूम्रपान (सिगरेट, बीड़ी वगैरह) करते हैं?', options: {} },
      alcoholFrequency: {
        prompt: 'आप कितनी बार शराब पीते हैं?',
        options: { never: 'कभी नहीं', occasionally: 'कभी-कभार', weekly: 'हर हफ़्ते', daily: 'रोज़' },
      },
      sleepHoursPerNight: { prompt: 'औसतन, आप रात में कितने घंटे सोते हैं?', options: {} },
    },
    MENTAL_WELLNESS: {
      // Same wording as the Daily Pulse check-in, so the two never disagree.
      ...messagesFor(dailyPulseMessages, 'hi').questions,
      copingConfidence: {
        prompt: '1 से 5 के बीच, रोज़ के स्ट्रेस को संभालने को लेकर आप ख़ुद पर कितना भरोसा महसूस करते हैं?',
        options: {},
      },
    },
  },
};

/**
 * The question as shown in `language`: the server's English untouched for
 * English, otherwise the translated prompt and option labels by assessment
 * type, key and option value, falling back to the server's English for
 * anything not translated. Option values are kept as-is, so answers sent back
 * never change.
 */
export function localizeQuestion(
  type: AssessmentType,
  question: QuestionnaireQuestionDto,
  language: Language,
): QuestionnaireQuestionDto {
  if (language === DEFAULT_LANGUAGE) return question;
  const text = (assessmentQuestionMessages as Partial<Record<Language, QuestionTexts>>)[language]?.[type]?.[question.key];
  if (!text) return question;
  return {
    ...question,
    prompt: text.prompt || question.prompt,
    options: question.options
      ? question.options.map((option) => ({ ...option, label: text.options[option.value] ?? option.label }))
      : question.options,
  };
}
