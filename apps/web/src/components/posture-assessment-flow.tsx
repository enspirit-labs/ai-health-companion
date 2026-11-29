'use client';

import type { AssessmentState } from '@aidoctor/shared';

import { CompletionCard } from '@/components/completion-card';
import { PostureCapture, type PostureCaptureOrientation } from '@/components/posture-capture';
import { useMessages } from '@/lib/i18n/language-provider';
import { cameraAssessmentMessages } from '@/lib/i18n/messages/camera-assessments';

// Mirrors eye-assessment-flow.tsx's DIRECTIONS pattern — one entry per
// capture step, driving both the on-screen prompt and which mediaAsset
// captureLabel marks that step done.
// Prompts live in the message file, under postureFlow.steps[key].
const STEPS: Array<{ key: PostureCaptureOrientation }> = [{ key: 'front' }, { key: 'left' }, { key: 'right' }];

interface Props {
  state: AssessmentState;
  isUploading: boolean;
  isCompleting: boolean;
  onCapture: (blob: Blob, captureLabel: string) => void;
  onComplete: () => void;
}

export function PostureAssessmentFlow({ state, isUploading, isCompleting, onCapture, onComplete }: Props) {
  const { mediaAssets, isReadyToComplete } = state;
  const messages = useMessages(cameraAssessmentMessages);

  const nextStep = STEPS.find((step) => !mediaAssets.some((m) => m.captureLabel === step.key));
  if (nextStep) {
    return (
      <div className="flex flex-col items-center gap-4">
        <p className="text-xs text-muted-foreground">
          {messages.common.photoStep(mediaAssets.length + 1, STEPS.length)}
        </p>
        <PostureCapture
          key={nextStep.key}
          isSubmitting={isUploading}
          promptText={messages.postureFlow.steps[nextStep.key]}
          orientation={nextStep.key}
          onCapture={(blob) => onCapture(blob, nextStep.key)}
        />
      </div>
    );
  }

  return (
    <CompletionCard
      title={messages.postureFlow.complete}
      actionLabel={messages.common.getMyResult}
      isActionDisabled={!isReadyToComplete}
      isActionPending={isCompleting}
      onAction={onComplete}
    />
  );
}
