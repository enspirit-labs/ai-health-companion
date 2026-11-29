import { bandpass, mean, resampleUniform, spectralPeak } from './vitals-dsp';

/** Breathing search band: 6–30 breaths/min. */
export const RESPIRATION_BAND_HZ = [0.1, 0.5] as const;

/** Shortest signal a breathing rate is estimated from. */
export const RESPIRATION_MIN_SECONDS = 20;

const AMPLITUDE_SERIES_HZ = 4;

/**
 * Breathing rate (breaths/min) from two respiratory modulations of the skin
 * signal, keeping whichever has the more prominent spectral peak:
 *  - baseline (intensity) modulation of a slowly varying channel mean, and
 *  - amplitude modulation of the detected beats.
 * Null when the signal is shorter than RESPIRATION_MIN_SECONDS or neither
 * modulation yields a peak.
 */
export function estimateRespiratoryRate(
  baseline: readonly number[],
  fs: number,
  beats: readonly { timeSec: number; amplitude: number }[],
): number | null {
  if (baseline.length < RESPIRATION_MIN_SECONDS * fs) return null;
  const [low, high] = RESPIRATION_BAND_HZ;
  const candidates = [];

  const linear = removeLinearTrend(baseline);
  const fromBaseline = spectralPeak(bandpass(linear, fs, low, high), fs, low, high);
  if (fromBaseline) candidates.push(fromBaseline);

  if (beats.length >= 10) {
    const series = resampleUniform(
      beats.map((b) => b.timeSec * 1000),
      beats.map((b) => b.amplitude),
      AMPLITUDE_SERIES_HZ,
    );
    const fromAmplitude = spectralPeak(
      bandpass(removeLinearTrend(series), AMPLITUDE_SERIES_HZ, low, high),
      AMPLITUDE_SERIES_HZ,
      low,
      high,
    );
    if (fromAmplitude) candidates.push(fromAmplitude);
  }

  if (candidates.length === 0) return null;
  const best = candidates.reduce((a, b) => (b.prominence > a.prominence ? b : a));
  return best.frequencyHz * 60;
}

function removeLinearTrend(x: readonly number[]): number[] {
  const n = x.length;
  if (n < 2) return x.map(() => 0);
  const xm = (n - 1) / 2;
  const ym = mean(x);
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (i - xm) * ((x[i] as number) - ym);
    den += (i - xm) * (i - xm);
  }
  const slope = den === 0 ? 0 : num / den;
  return x.map((v, i) => v - ym - slope * (i - xm));
}
