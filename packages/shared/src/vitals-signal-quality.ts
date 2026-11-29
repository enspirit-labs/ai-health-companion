import { bandpass, detrend, spectralPeak, spectralSnrDb, std } from './vitals-dsp';
import { HEART_RATE_BAND_HZ } from './vitals-heart-rate';

export const SIGNAL_QUALITY_LEVELS = ['GOOD', 'FAIR', 'POOR'] as const;
export type SignalQualityLevel = (typeof SIGNAL_QUALITY_LEVELS)[number];

/**
 * Starting thresholds, to be tuned in the on-device spike (plan sub-task 5).
 * Changing any of them should come with a note of the device data behind it.
 */
export const SIGNAL_QUALITY_THRESHOLDS = {
  minEffectiveFps: 20,
  /**
   * Heart rate and breathing come from the whole-scan spectrum, so a short
   * gap (2–6 dropped frames, common on busy phones) is bridged by resampling.
   */
  maxFrameGapMs: 250,
  /** HRV depends on exact beat timing, which a gap over ~3 frames corrupts. */
  hrvMaxFrameGapMs: 100,
  goodSnrDb: 3,
  passSnrDb: -2,
  heartRateMinSeconds: 15,
  respiratoryRateMinSeconds: 30,
  hrvMinSeconds: 58,
  hrvMinBeats: 40,
  maxMotion: 0.5,
  /** Coefficient of variation of inter-beat intervals above which timing is unsteady. */
  maxIbiVariation: 0.25,
} as const;

export interface SignalQualityInput {
  /** Real capture timestamps of each frame, in ms. */
  frameTimesMs: readonly number[];
  /** Evenly resampled pulse signal (e.g. POS output). */
  pulse: readonly number[];
  fs: number;
  beatTimesSec: readonly number[];
  /** Mean motion score from the capture layer, 0 (still) to 1 (heavy). */
  motion?: number;
  /** False when the capture layer judged lighting too poor. */
  lightingOk?: boolean;
}

export interface SignalQuality {
  overall: SignalQualityLevel;
  heartRate: boolean;
  respiratoryRate: boolean;
  hrv: boolean;
  /**
   * Beat timing too uneven to trust. Treated as low quality — never shown to
   * the user as an "irregular rhythm", which would be a diagnostic claim.
   */
  unsteadyTiming: boolean;
  snrDb: number;
  effectiveFps: number;
  maxGapMs: number;
  durationSec: number;
}

/**
 * Decides which measures a scan may show. Every measure is withheld unless
 * the signal is long enough, evenly timed, and clearly periodic.
 */
export function assessSignalQuality(input: SignalQualityInput): SignalQuality {
  const t = SIGNAL_QUALITY_THRESHOLDS;
  const frames = input.frameTimesMs;
  const first = frames[0] ?? 0;
  const last = frames[frames.length - 1] ?? 0;
  const durationSec = frames.length > 1 ? (last - first) / 1000 : 0;
  const effectiveFps = durationSec > 0 ? (frames.length - 1) / durationSec : 0;
  let maxGapMs = 0;
  for (let i = 1; i < frames.length; i++) maxGapMs = Math.max(maxGapMs, (frames[i] as number) - (frames[i - 1] as number));

  const snrDb = pulseSnrDb(input.pulse, input.fs);
  const unsteadyTiming = isUnsteady(input.beatTimesSec, t.maxIbiVariation);
  const timingOk = effectiveFps >= t.minEffectiveFps && maxGapMs <= t.maxFrameGapMs;
  const captureOk = (input.motion ?? 0) <= t.maxMotion && input.lightingOk !== false;
  const usable = timingOk && captureOk && !unsteadyTiming && snrDb >= t.passSnrDb;

  const overall: SignalQualityLevel = !usable ? 'POOR' : snrDb >= t.goodSnrDb ? 'GOOD' : 'FAIR';
  const heartRate = usable && durationSec >= t.heartRateMinSeconds;
  const respiratoryRate = usable && durationSec >= t.respiratoryRateMinSeconds;
  const hrv =
    heartRate &&
    overall === 'GOOD' &&
    maxGapMs <= t.hrvMaxFrameGapMs &&
    durationSec >= t.hrvMinSeconds &&
    input.beatTimesSec.length >= t.hrvMinBeats;

  return { overall, heartRate, respiratoryRate, hrv, unsteadyTiming, snrDb, effectiveFps, maxGapMs, durationSec };
}

function pulseSnrDb(pulse: readonly number[], fs: number): number {
  if (pulse.length < 4 || std(pulse) === 0) return -Infinity;
  const [low, high] = HEART_RATE_BAND_HZ;
  const filtered = bandpass(detrend(pulse), fs, low, high + 0.5);
  const peak = spectralPeak(filtered, fs, low, high);
  if (!peak) return -Infinity;
  return spectralSnrDb(filtered, fs, peak.frequencyHz, low, high + 0.5);
}

function isUnsteady(beatTimesSec: readonly number[], maxVariation: number): boolean {
  if (beatTimesSec.length < 5) return false;
  const ibis = beatTimesSec.slice(1).map((b, i) => b - (beatTimesSec[i] as number));
  const m = ibis.reduce((s, v) => s + v, 0) / ibis.length;
  return m > 0 && std(ibis) / m > maxVariation;
}
