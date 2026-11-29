import type { QuestionnaireQuestionDto } from '@aidoctor/shared';

import { DEFAULT_LANGUAGE, type Language } from '../language';
import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 26 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names. Mood,
// stress and worry questions stay gentle and non-clinical.

interface QuestionText {
  prompt: string;
  /** Option labels by option value; values themselves are never translated. */
  options: Record<string, string>;
}

/**
 * The Daily Pulse check-in. Question text comes from the API (seeded in
 * apps/api/prisma/seed.ts); `questions` mirrors that English seed copy only as
 * the reference for each translation. English screens always show the
 * server's own text — see localizePulseQuestion.
 */
const en = {
  title: 'Daily Pulse',
  notAvailableTitle: "Daily Pulse isn't available yet",
  notAvailableBody: 'Check back later, or explore the assessments already available from your dashboard.',
  backToDashboard: 'Back to dashboard',
  loadError: "Could not load today's check-in.",
  loading: 'Loading…',
  completeTitle: 'Daily streak completed! Nice work today.',
  goToDashboard: 'Go to Dashboard',
  questions: {
    moodRating: {
      prompt: 'On a scale of 1-5, how would you rate your overall mood this week?',
      options: {},
    },
    stressLevel: {
      prompt: 'How would you describe your stress level recently?',
      options: { low: 'Low', moderate: 'Moderate', high: 'High', severe: 'Severe' },
    },
    sleepQuality: {
      prompt: 'How would you rate your sleep quality?',
      options: { poor: 'Poor', fair: 'Fair', good: 'Good', excellent: 'Excellent' },
    },
    socialConnection: {
      prompt: 'How often do you feel connected to friends or family?',
      options: { rarely: 'Rarely', sometimes: 'Sometimes', often: 'Often', always: 'Always' },
    },
    anxietyFrequency: {
      prompt: 'How often do you feel anxious or on edge?',
      options: { never: 'Never', rarely: 'Rarely', sometimes: 'Sometimes', often: 'Often' },
    },
  } as Record<string, QuestionText>,
};

export const dailyPulseMessages: Messages<typeof en> = {
  en,
  hi: {
    title: 'डेली पल्स',
    notAvailableTitle: 'डेली पल्स अभी उपलब्ध नहीं है',
    notAvailableBody: 'थोड़ी देर बाद फिर देखें, या तब तक डैशबोर्ड से बाकी जाँच आज़माएँ।',
    backToDashboard: 'डैशबोर्ड पर वापस जाएँ',
    loadError: 'आज का चेक-इन लोड नहीं हो सका।',
    loading: 'लोड हो रहा है…',
    completeTitle: 'आज की स्ट्रीक पूरी हुई! बहुत बढ़िया।',
    goToDashboard: 'डैशबोर्ड पर जाएँ',
    questions: {
      moodRating: {
        prompt: '1 से 5 के बीच, इस हफ़्ते आपका मूड कुल मिलाकर कैसा रहा?',
        options: {},
      },
      stressLevel: {
        prompt: 'आजकल आपका स्ट्रेस कितना रहता है?',
        options: { low: 'कम', moderate: 'थोड़ा-बहुत', high: 'ज़्यादा', severe: 'बहुत ज़्यादा' },
      },
      sleepQuality: {
        prompt: 'आपकी नींद कैसी रहती है?',
        options: { poor: 'ख़राब', fair: 'ठीक-ठाक', good: 'अच्छी', excellent: 'बहुत अच्छी' },
      },
      socialConnection: {
        prompt: 'आप कितनी बार दोस्तों या परिवार से जुड़ा हुआ महसूस करते हैं?',
        options: { rarely: 'बहुत कम', sometimes: 'कभी-कभी', often: 'अक्सर', always: 'हमेशा' },
      },
      anxietyFrequency: {
        prompt: 'आप कितनी बार बेचैनी या घबराहट महसूस करते हैं?',
        options: { never: 'कभी नहीं', rarely: 'बहुत कम', sometimes: 'कभी-कभी', often: 'अक्सर' },
      },
    },
  },
};

/**
 * The question as shown in `language`: the server's English untouched for
 * English, otherwise the translated prompt and option labels by key / value,
 * falling back to the server's English for anything not translated. Option
 * values are kept as-is, so answers sent back never change.
 */
export function localizePulseQuestion(question: QuestionnaireQuestionDto, language: Language): QuestionnaireQuestionDto {
  if (language === DEFAULT_LANGUAGE) return question;
  const text = (dailyPulseMessages as Partial<Record<Language, typeof en>>)[language]?.questions[question.key];
  if (!text) return question;
  return {
    ...question,
    prompt: text.prompt || question.prompt,
    options: question.options
      ? question.options.map((option) => ({ ...option, label: text.options[option.value] ?? option.label }))
      : question.options,
  };
}
