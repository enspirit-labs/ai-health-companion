import { evaluateTeethCaptureFrame } from '@/lib/cv/teeth-capture-guidance';
import { CROWDED_HINT } from '@/lib/cv/occupancy';
import { cameraErrorMessage, microphoneErrorMessage } from '@/lib/media/user-media';
import { cameraAssessmentMessages } from './camera-assessments';

const { en, hi } = cameraAssessmentMessages;

const DEVANAGARI = /[ऀ-ॿ]/;

describe('cameraAssessmentMessages', () => {
  describe('media errors', () => {
    // Every message user-media.ts can produce, for both devices.
    const failures: unknown[] = [
      new Error('This requires a secure connection (HTTPS or localhost) and browser permission.'),
      new DOMException('denied', 'NotAllowedError'),
      new DOMException('missing', 'NotFoundError'),
      new Error('something else'),
    ];
    const messages = failures.flatMap((failure) => [cameraErrorMessage(failure).message, microphoneErrorMessage(failure).message]);

    it('passes every English message through unchanged', () => {
      for (const message of messages) expect(en.common.mediaError(message)).toBe(message);
    });

    it('has Hindi for every message user-media.ts can produce', () => {
      for (const message of messages) expect(hi?.common.mediaError(message)).toMatch(DEVANAGARI);
    });
  });

  describe('teeth instructions', () => {
    it('has Hindi for a live instruction from the teeth guidance', () => {
      const { instruction } = evaluateTeethCaptureFrame({ faceCount: 2, landmarks: undefined, videoWidth: 1280, videoHeight: 720, pixelFrame: undefined, movementDelta: undefined });

      expect(en.teeth.instruction(instruction)).toBe(instruction);
      expect(hi?.teeth.instruction(instruction)).toBe('ध्यान दें कि फ़्रेम में सिर्फ़ एक ही व्यक्ति हो।');
    });
  });

  describe('posture', () => {
    it('keeps the English crowded-frame hint identical to the shared one', () => {
      expect(en.posture.crowded).toBe(CROWDED_HINT);
    });

    it('names the requested side in Hindi', () => {
      expect(hi?.posture.wrongSide('left')).toBe('यह आपकी दाईं तरफ़ है — कृपया दूसरी तरफ़ मुड़ें और अपनी बाईं तरफ़ दिखाएँ।');
      expect(hi?.posture.nearSideHidden('right')).toContain('दायाँ कंधा');
    });
  });
});
