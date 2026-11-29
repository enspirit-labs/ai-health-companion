import { bandpass, detrend, spectralPeak, std } from './vitals-dsp';

/** Heart-rate search band: 42–210 bpm. */
export const HEART_RATE_BAND_HZ = [0.7, 3.5] as const;

/** Shortest signal a heart rate is estimated from. */
export const HEART_RATE_MIN_SECONDS = 5;

/**
 * Heart rate (bpm) from an evenly sampled pulse signal (e.g. POS output):
 * detrend, band-pass to the heart-rate band, take the spectral peak. Null when
 * the signal is too short or flat — never NaN.
 */
export function estimateHeartRate(pulse: readonly number[], fs: number): number | null {
  if (pulse.length < HEART_RATE_MIN_SECONDS * fs || std(pulse) === 0) return null;
  const [low, high] = HEART_RATE_BAND_HZ;
  const filtered = bandpass(detrend(pulse), fs, low, high);
  const peak = spectralPeak(filtered, fs, low, high);
  return peak ? peak.frequencyHz * 60 : null;
}
