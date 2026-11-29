import { chooseGuidanceCue } from '@/lib/cv/guidance-cue';
import { chooseIdleNudge } from '@/lib/cv/idle-nudge';
import { EMPTY_OCCUPANCY } from '@/lib/cv/occupancy';
import { movementTestMessages } from './movement-tests';

const en = movementTestMessages.en;
const hi = movementTestMessages.hi!;

const ALL_IN_VIEW = { head: true, torso: true, arms: true, legs: true, missing: [] };

describe('movementTestMessages', () => {
  describe('camera.guidanceCue', () => {
    it('passes the English cue through exactly as lib/cv wrote it', () => {
      const cue = chooseGuidanceCue({
        lighting: null,
        regions: { ...ALL_IN_VIEW, legs: false, missing: ['legs'] },
        facing: { direction: 'forward', isFacingForward: true },
        started: false,
      });

      expect(en.camera.guidanceCue(cue)).toBe(cue.text);
    });

    it('rebuilds a framing cue in Hindi with the missing body parts named', () => {
      const cue = chooseGuidanceCue({
        lighting: null,
        regions: { ...ALL_IN_VIEW, arms: false, legs: false, missing: ['arms', 'legs'] },
        facing: { direction: 'forward', isFacingForward: true },
        started: false,
      });

      expect(hi.camera.guidanceCue(cue)).toBe('थोड़ा पीछे हटें ताकि ये हिस्से दिखें: बाँहें, टाँगें');
    });

    it('asks an empty frame to step in, in Hindi', () => {
      const cue = chooseGuidanceCue({
        lighting: null,
        regions: ALL_IN_VIEW,
        facing: { direction: 'forward', isFacingForward: true },
        started: false,
        occupancy: EMPTY_OCCUPANCY,
      });

      expect(hi.camera.guidanceCue(cue)).toBe(hi.camera.absent);
    });
  });

  describe('squats.idleNudge', () => {
    it('keeps the English nudge as lib/cv wrote it', () => {
      const nudge = chooseIdleNudge({ idleForMs: 12000, isDescending: false, repCount: 4, secondsLeft: 7.2 })!;

      expect(en.squats.idleNudge(nudge, 4, 7.2)).toBe(nudge.text);
    });

    it('counts down the seconds left in Hindi, rounding up like the English', () => {
      const nudge = chooseIdleNudge({ idleForMs: 12000, isDescending: false, repCount: 4, secondsLeft: 7.2 })!;

      expect(nudge.text).toMatch(/Only 8 seconds left/);
      expect(hi.squats.idleNudge(nudge, 4, 7.2)).toMatch(/^बस 8 सेकंड बाकी/);
    });
  });

  describe('walking faults', () => {
    it('names every walking fault in Hindi', () => {
      for (const kind of Object.keys(en.walking.faultSummary)) {
        const fault = { kind: kind as 'hip-drop', label: 'x', hint: 'x' };
        expect(hi.walking.faultLabel(fault)).not.toBe('x');
        expect(hi.walking.faultHint(fault)).not.toBe('x');
      }
    });
  });
});
