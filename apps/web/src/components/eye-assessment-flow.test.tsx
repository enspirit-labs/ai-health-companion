import type { AssessmentState } from '@aidoctor/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { EyeAssessmentFlow } from './eye-assessment-flow';

// The camera step needs MediaPipe and a real video stream; every test here
// starts after all five photos are captured, so a stub is enough.
jest.mock('@/components/face-mesh-capture', () => ({
  FaceMeshCapture: ({ promptText }: { promptText?: string }) => <div>camera: {promptText}</div>,
}));

const ALL_PHOTOS = ['center', 'left', 'right', 'up', 'down'].map((captureLabel, i) => ({
  id: `m${i}`,
  kind: 'IMAGE' as const,
  captureLabel,
}));

function state(testResults: Record<string, unknown>): AssessmentState {
  return {
    id: 'eye-1',
    type: 'EYE',
    status: 'IN_PROGRESS',
    inputMode: 'CAMERA_IMAGE',
    questions: [],
    answers: {},
    nextQuestion: null,
    mediaAssets: ALL_PHOTOS,
    testResults,
    isReadyToComplete: true,
  };
}

function flow(testResults: Record<string, unknown>, onRecordTestResult = jest.fn(), mediaAssets = ALL_PHOTOS) {
  return (
    <EyeAssessmentFlow
      state={{ ...state(testResults), mediaAssets }}
      isUploading={false}
      isRecording={false}
      isCompleting={false}
      onCapture={jest.fn()}
      onRecordTestResult={onRecordTestResult}
      onComplete={jest.fn()}
    />
  );
}

function renderFlow(testResults: Record<string, unknown>, onRecordTestResult = jest.fn()) {
  render(flow(testResults, onRecordTestResult));
  return { onRecordTestResult };
}

describe('EyeAssessmentFlow', () => {
  it('goes straight from the photos to the contrast check, with no acuity or colour-vision test', () => {
    renderFlow({});

    expect(screen.getByText('Contrast sensitivity check')).toBeInTheDocument();
    expect(screen.queryByText(/acuity|colou?r/i)).not.toBeInTheDocument();
  });

  it('shows the screen-comfort habits questionnaire after the contrast check', () => {
    renderFlow({ contrastSensitivity: 'Excellent' });

    expect(screen.getByText('Screen-comfort habits')).toBeInTheDocument();
    expect(screen.queryByText(/dry eye/i)).not.toBeInTheDocument();
  });

  it('records the screen-comfort answers under the existing result key', async () => {
    const user = userEvent.setup();
    const { onRecordTestResult } = renderFlow({ contrastSensitivity: 'Excellent' });

    // Each question animates in only after the previous one has exited, so
    // wait for its own heading before answering.
    const prompts = [/scratchy/i, /sting/i, /bright screens/i, /tired after screen use/i, /focusing on your screen/i];
    for (const [i, prompt] of prompts.entries()) {
      await screen.findByRole('heading', { name: prompt });
      await user.click(screen.getByRole('button', { name: 'Never' }));
      await user.click(screen.getByRole('button', { name: i < prompts.length - 1 ? 'Continue' : 'Done' }));
    }

    expect(onRecordTestResult).toHaveBeenCalledWith({
      key: 'dryEyeQuestionnaire',
      value: { score: 0, severity: 'Comfortable' },
    });
  });

  it('offers the result once the contrast check and questionnaire are both recorded', () => {
    renderFlow({ contrastSensitivity: 'Excellent', dryEyeQuestionnaire: { score: 0, severity: 'Comfortable' } });

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Get my result' })).toBeEnabled();
  });

  describe('in Hindi', () => {
    afterEach(() => {
      clearSavedLanguage();
    });

    it('starts the photos with a Hindi step count and instruction', async () => {
      await renderInLanguage(flow({}, jest.fn(), []), 'hi');

      expect(screen.getByText('3 में से फ़ोटो 1')).toBeInTheDocument();
      expect(screen.getByText('camera: सीधे कैमरे की तरफ़ देखें')).toBeInTheDocument();
    });

    it('shows the contrast check in Hindi', async () => {
      await renderInLanguage(flow({}), 'hi');

      expect(screen.getByText('हल्के अक्षर पहचानने की जाँच')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'जाँचें' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'नहीं दिख रहा' })).toBeEnabled();
    });

    it('asks the screen-comfort questions in Hindi but records the same answers as in English', async () => {
      const user = userEvent.setup();
      const onRecordTestResult = jest.fn();
      await renderInLanguage(flow({ contrastSensitivity: 'Excellent' }, onRecordTestResult), 'hi');

      expect(screen.getByText('स्क्रीन इस्तेमाल की आदतें')).toBeInTheDocument();
      const prompts = [/किरकिरापन/, /चुभन/, /तेज़ रोशनी/, /थकी हुई/, /नज़र टिकाना/];
      for (const [i, prompt] of prompts.entries()) {
        await screen.findByRole('heading', { name: prompt });
        await user.click(screen.getByRole('button', { name: 'कभी नहीं' }));
        await user.click(screen.getByRole('button', { name: i < prompts.length - 1 ? 'आगे बढ़ें' : 'हो गया' }));
      }

      expect(onRecordTestResult).toHaveBeenCalledWith({
        key: 'dryEyeQuestionnaire',
        value: { score: 0, severity: 'Comfortable' },
      });
    });

    it('offers the result in Hindi', async () => {
      await renderInLanguage(flow({ contrastSensitivity: 'Excellent', dryEyeQuestionnaire: { score: 0, severity: 'Comfortable' } }), 'hi');

      expect(screen.getByRole('status')).toHaveTextContent('सारी फ़ोटो और जाँचें पूरी हो गईं।');
      expect(screen.getByRole('button', { name: 'मेरा नतीजा देखें' })).toBeEnabled();
    });
  });
});
