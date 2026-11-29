/** Two beats closer than this (a 180 bpm interval) count as one. */
export const MIN_BEAT_INTERVAL_SEC = 1 / 3;

/** Fewest beats an RMSSD is computed from. */
export const RMSSD_MIN_BEATS = 10;

/**
 * Beat times (seconds) from a zero-mean, band-passed pulse signal: positive
 * local maxima at least MIN_BEAT_INTERVAL_SEC apart (the taller one wins).
 * With `interpolate` (default), each peak time is refined by fitting a parabola
 * through the three samples around it — at 30 fps a raw peak is only known to
 * ±17 ms, which badly inflates RMSSD.
 */
export function detectBeats(
  pulse: readonly number[],
  fs: number,
  opts: { interpolate?: boolean } = {},
): number[] {
  const interpolate = opts.interpolate ?? true;
  const minGap = MIN_BEAT_INTERVAL_SEC * fs;
  const peaks: { index: number; value: number }[] = [];
  for (let i = 1; i < pulse.length - 1; i++) {
    const v = pulse[i] as number;
    if (v <= 0 || v <= (pulse[i - 1] as number) || v < (pulse[i + 1] as number)) continue;
    const last = peaks[peaks.length - 1];
    if (last && i - last.index < minGap) {
      if (v > last.value) peaks[peaks.length - 1] = { index: i, value: v };
      continue;
    }
    peaks.push({ index: i, value: v });
  }
  return peaks.map(({ index }) => {
    if (!interpolate) return index / fs;
    const y0 = pulse[index - 1] as number;
    const y1 = pulse[index] as number;
    const y2 = pulse[index + 1] as number;
    const denom = y0 - 2 * y1 + y2;
    const delta = denom === 0 ? 0 : (0.5 * (y0 - y2)) / denom;
    return (index + delta) / fs;
  });
}

/**
 * RMSSD in milliseconds: root mean square of successive differences between
 * inter-beat intervals. Null with fewer than RMSSD_MIN_BEATS beats.
 */
export function computeRmssd(beatTimesSec: readonly number[]): number | null {
  if (beatTimesSec.length < RMSSD_MIN_BEATS) return null;
  const ibis = beatTimesSec.slice(1).map((t, i) => (t - (beatTimesSec[i] as number)) * 1000);
  const diffs = ibis.slice(1).map((v, i) => v - (ibis[i] as number));
  if (diffs.length === 0) return null;
  return Math.sqrt(diffs.reduce((s, d) => s + d * d, 0) / diffs.length);
}
