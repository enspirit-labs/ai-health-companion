import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 26 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.

/**
 * Chrome shared by every one-question-at-a-time flow (QuestionFlow,
 * AssessmentQuestion, CompletionCard, AiProcessingLoader): used by onboarding,
 * Daily Pulse and the full assessments alike.
 */
const en = {
  continue: 'Continue',
  yes: 'Yes',
  no: 'No',
  previous: 'Previous',
  questionOf: (n: number, total: number) => `Question ${n} of ${total}`,
  analyzing: 'Analyzing…',
  processingMessages: [
    'Reviewing what you captured…',
    'Running AI health reasoning…',
    'Weighing your risk factors…',
    'Cross-checking against wellness norms…',
    'Drafting your recommendations…',
    'Almost ready…',
  ],
  processingScreenReader: 'Fetching your health results from AI. This can take a few seconds.',
};

export const questionnaireMessages: Messages<typeof en> = {
  en,
  hi: {
    continue: 'आगे बढ़ें',
    yes: 'हाँ',
    no: 'नहीं',
    previous: 'पिछला',
    questionOf: (n: number, total: number) => `सवाल ${n}, कुल ${total} में से`,
    analyzing: 'जानकारी देखी जा रही है…',
    processingMessages: [
      'आपकी दी हुई जानकारी देखी जा रही है…',
      'AI आपकी सेहत की जानकारी समझ रहा है…',
      'ध्यान देने वाली बातें परखी जा रही हैं…',
      'वेलनेस के आम पैमानों से मिलान हो रहा है…',
      'आपके लिए सुझाव तैयार हो रहे हैं…',
      'बस थोड़ी देर और…',
    ],
    processingScreenReader: 'AI से आपकी सेहत के नतीजे लाए जा रहे हैं। इसमें कुछ सेकंड लग सकते हैं।',
  },
};
