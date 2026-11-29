import { describe, expect, it } from 'vitest';
import { assessSignalQuality } from './vitals-signal-quality';
import { beatTimesFromIbis, cosinePulse, unevenFrameTimesMs, uniformTimes, withNoise } from './vitals-test-signals';

const FS = 30;

function evenFrames(durationSec: number) {
  return uniformTimes(durationSec, FS).map((s) => s * 1000);
}

function steadyBeats(durationSec: number, bpm = 72) {
  return beatTimesFromIbis(new Array(Math.floor((durationSec * bpm) / 60)).fill(60000 / bpm - 0)).map((b, i) => b + (i % 2 ? 0.01 : -0.01));
}

describe('assessSignalQuality', () => {
  it('passes every measure for a clean 60 s, 72 bpm signal', () => {
    const q = assessSignalQuality({
      frameTimesMs: evenFrames(62),
      pulse: withNoise(cosinePulse(uniformTimes(62, FS), 72), 0.2, 1),
      fs: FS,
      beatTimesSec: steadyBeats(62),
    });
    expect(q.overall).toBe('GOOD');
    expect(q.heartRate).toBe(true);
    expect(q.respiratoryRate).toBe(true);
    expect(q.hrv).toBe(true);
    expect(q.unsteadyTiming).toBe(false);
  });

  it('fails every measure for pure noise', () => {
    const q = assessSignalQuality({
      frameTimesMs: evenFrames(62),
      pulse: withNoise(new Array(62 * FS).fill(0), 1, 9),
      fs: FS,
      beatTimesSec: [],
    });
    expect(q.overall).toBe('POOR');
    expect([q.heartRate, q.respiratoryRate, q.hrv]).toEqual([false, false, false]);
  });

  it('fails when the effective frame rate drops below 20 fps', () => {
    const frames = unevenFrameTimesMs(62, FS, { dropRate: 0.45, jitterMs: 0, seed: 4 });
    const q = assessSignalQuality({
      frameTimesMs: frames,
      pulse: cosinePulse(uniformTimes(62, FS), 72),
      fs: FS,
      beatTimesSec: steadyBeats(62),
    });
    expect(q.effectiveFps).toBeLessThan(20);
    expect(q.heartRate).toBe(false);
  });

  it('keeps heart rate but withholds HRV when a frame gap is between 100 and 250 ms', () => {
    const frames = evenFrames(62).filter((ms) => ms < 20000 || ms > 20150);
    const q = assessSignalQuality({
      frameTimesMs: frames,
      pulse: cosinePulse(uniformTimes(62, FS), 72),
      fs: FS,
      beatTimesSec: steadyBeats(62),
    });
    expect(q.maxGapMs).toBeGreaterThan(100);
    expect(q.maxGapMs).toBeLessThanOrEqual(250);
    expect(q.heartRate).toBe(true);
    expect(q.respiratoryRate).toBe(true);
    expect(q.hrv).toBe(false);
  });

  it('fails every measure when a frame gap exceeds 250 ms', () => {
    const frames = evenFrames(62).filter((ms) => ms < 20000 || ms > 20300);
    const q = assessSignalQuality({
      frameTimesMs: frames,
      pulse: cosinePulse(uniformTimes(62, FS), 72),
      fs: FS,
      beatTimesSec: steadyBeats(62),
    });
    expect(q.maxGapMs).toBeGreaterThan(250);
    expect([q.heartRate, q.respiratoryRate, q.hrv]).toEqual([false, false, false]);
  });

  it('withholds HRV under 60 s of signal even when heart rate passes', () => {
    const q = assessSignalQuality({
      frameTimesMs: evenFrames(40),
      pulse: cosinePulse(uniformTimes(40, FS), 72),
      fs: FS,
      beatTimesSec: steadyBeats(40),
    });
    expect(q.heartRate).toBe(true);
    expect(q.hrv).toBe(false);
  });

  it('withholds breathing rate under 30 s of signal even when heart rate passes', () => {
    const q = assessSignalQuality({
      frameTimesMs: evenFrames(20),
      pulse: cosinePulse(uniformTimes(20, FS), 72),
      fs: FS,
      beatTimesSec: steadyBeats(20),
    });
    expect(q.heartRate).toBe(true);
    expect(q.respiratoryRate).toBe(false);
  });

  it('treats very irregular beat timing as low quality, failing every measure', () => {
    const irregular = beatTimesFromIbis(Array.from({ length: 70 }, (_, k) => (k % 3 === 0 ? 450 : k % 3 === 1 ? 1200 : 800)));
    const q = assessSignalQuality({
      frameTimesMs: evenFrames(62),
      pulse: cosinePulse(uniformTimes(62, FS), 72),
      fs: FS,
      beatTimesSec: irregular,
    });
    expect(q.unsteadyTiming).toBe(true);
    expect(q.overall).toBe('POOR');
    expect([q.heartRate, q.respiratoryRate, q.hrv]).toEqual([false, false, false]);
  });

  it('fails when the caller reports heavy motion or poor lighting', () => {
    const base = {
      frameTimesMs: evenFrames(62),
      pulse: cosinePulse(uniformTimes(62, FS), 72),
      fs: FS,
      beatTimesSec: steadyBeats(62),
    };
    expect(assessSignalQuality({ ...base, motion: 0.8 }).overall).toBe('POOR');
    expect(assessSignalQuality({ ...base, lightingOk: false }).overall).toBe('POOR');
  });
});
