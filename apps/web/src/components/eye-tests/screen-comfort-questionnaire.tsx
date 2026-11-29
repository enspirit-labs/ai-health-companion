'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { QuestionFlow } from '@/components/questionnaire/question-flow';
import { cn } from '@/lib/utils';
import { useMessages } from '@/lib/i18n/language-provider';
import { cameraAssessmentMessages } from '@/lib/i18n/messages/camera-assessments';

interface Props {
  isSubmitting: boolean;
  onComplete: (result: { score: number; severity: string }) => void;
}

// Question keys are unchanged from the original questionnaire so stored
// answers stay comparable; only the wording moved to screen-habit language.
// The wording itself lives in the message file, under screenComfort.questions[key].
const QUESTIONS = [
  { key: 'grittiness' },
  { key: 'burning' },
  { key: 'lightSensitivity' },
  { key: 'screenDiscomfort' },
  { key: 'blurryByEvening' },
];

// Labels live in the message file, under screenComfort.frequency[value].
const FREQUENCY_OPTIONS = [{ value: 0 }, { value: 1 }, { value: 2 }, { value: 3 }, { value: 4 }];

function severityForScore(score: number): string {
  if (score <= 4) return 'Comfortable';
  if (score <= 9) return 'Mostly comfortable';
  if (score <= 15) return 'Some discomfort';
  return 'Frequent discomfort';
}

export function ScreenComfortQuestionnaire({ isSubmitting, onComplete }: Props) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const t = useMessages(cameraAssessmentMessages).screenComfort;

  const question = QUESTIONS[stepIndex];
  const selected = question ? answers[question.key] : undefined;

  function handleContinue() {
    if (selected === undefined) return;
    const next = { ...answers };
    if (stepIndex < QUESTIONS.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      const score = Object.values(next).reduce((sum, v) => sum + v, 0);
      onComplete({ score, severity: severityForScore(score) });
    }
  }

  if (!question) return null;

  return (
    <QuestionFlow
      questionKey={question.key}
      prompt={t.questions[question.key]}
      eyebrow={t.eyebrow}
      stepNumber={stepIndex + 1}
      totalSteps={QUESTIONS.length}
      onBack={stepIndex > 0 ? () => setStepIndex(stepIndex - 1) : undefined}
      center={false}
    >
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          handleContinue();
        }}
      >
        <div className="flex flex-col gap-2">
          {FREQUENCY_OPTIONS.map((option) => {
            const isActive = selected === option.value;
            return (
              <button
                key={option.value}
                type="button"
                disabled={isSubmitting}
                onClick={() => setAnswers((prev) => ({ ...prev, [question.key]: option.value }))}
                className={cn(
                  'cursor-pointer rounded-lg border px-4 py-3 text-left text-base transition-colors disabled:cursor-not-allowed',
                  isActive ? 'border-primary bg-primary/10 text-primary' : 'hover:bg-accent',
                )}
              >
                {t.frequency[option.value]}
              </button>
            );
          })}
        </div>
        <Button
          size="lg"
          type="submit"
          className="w-fit"
          disabled={selected === undefined || isSubmitting}
        >
          {stepIndex < QUESTIONS.length - 1 ? t.continue : t.done}
        </Button>
      </form>
    </QuestionFlow>
  );
}
