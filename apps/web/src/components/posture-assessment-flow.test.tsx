import type { AssessmentState } from '@aidoctor/shared';
import { render, screen } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { PostureAssessmentFlow } from './posture-assessment-flow';

// The camera step needs MediaPipe and a real video stream; a stub that shows
// the prompt it was given is enough to check each step's instruction.
jest.mock('@/components/posture-capture', () => ({
  PostureCapture: ({ promptText }: { promptText?: string }) => <p>{promptText}</p>,
}));

function state(captured: string[]): AssessmentState {
  return {
    id: 'posture-1',
    type: 'POSTURE',
    status: 'IN_PROGRESS',
    inputMode: 'CAMERA_IMAGE',
    questions: [],
    answers: {},
    nextQuestion: null,
    mediaAssets: captured.map((captureLabel, i) => ({ id: `m${i}`, kind: 'IMAGE' as const, captureLabel })),
    testResults: {},
    isReadyToComplete: captured.length === 3,
  };
}

function flow(captured: string[]) {
  return <PostureAssessmentFlow state={state(captured)} isUploading={false} isCompleting={false} onCapture={jest.fn()} onComplete={jest.fn()} />;
}

describe('PostureAssessmentFlow', () => {
  afterEach(() => {
    clearSavedLanguage();
  });

  it('starts with the front photo in English', () => {
    render(flow([]));

    expect(screen.getByText('Photo 1 of 3')).toBeInTheDocument();
    expect(screen.getByText('Stand facing the camera, arms relaxed at your sides')).toBeInTheDocument();
  });

  it('starts with the front photo in Hindi', async () => {
    await renderInLanguage(flow([]), 'hi');

    expect(screen.getByText('3 में से फ़ोटो 1')).toBeInTheDocument();
    expect(screen.getByText('कैमरे की तरफ़ मुँह करके खड़े हों, बाँहें ढीली छोड़कर बगल में रखें')).toBeInTheDocument();
  });

  it('asks for the left side next, in Hindi', async () => {
    await renderInLanguage(flow(['front']), 'hi');

    expect(screen.getByText('बाईं तरफ़ मुड़ें, शरीर को सहज रखें')).toBeInTheDocument();
  });

  it('offers the result in Hindi once every photo is in', async () => {
    await renderInLanguage(flow(['front', 'left', 'right']), 'hi');

    expect(screen.getByText('सारी फ़ोटो ले ली गईं। अब आप अपना नतीजा देख सकते हैं।')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'मेरा नतीजा देखें' })).toBeEnabled();
  });
});
