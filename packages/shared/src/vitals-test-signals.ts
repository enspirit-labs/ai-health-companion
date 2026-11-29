/**
 * Synthetic signals for the vitals unit tests. Test-only: not
 * exported from index.ts, so it never reaches the built package. Every
 * generator is deterministic (seeded) so a failing test fails the same way
 * every run.
 */

/** Small seeded PRNG (mulberry32) returning floats in [0, 1). */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal sample via Box–Muller. */
export function gaussian(rand: () => number): number {
  const u = Math.max(rand(), 1e-12);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Evenly spaced sample times in seconds. */
export function uniformTimes(durationSec: number, fs: number): number[] {
  const n = Math.floor(durationSec * fs);
  return Array.from({ length: n }, (_, i) => i / fs);
}

/**
 * Camera-like frame times in milliseconds: nominal `fs`, with a fraction of
 * frames dropped and some timing jitter, like a busy phone browser.
 */
export function unevenFrameTimesMs(
  durationSec: number,
  fs: number,
  opts: { dropRate: number; jitterMs: number; seed: number },
): number[] {
  const rand = seededRandom(opts.seed);
  const times: number[] = [];
  const n = Math.floor(durationSec * fs);
  for (let i = 0; i < n; i++) {
    if (i > 0 && i < n - 1 && rand() < opts.dropRate) continue;
    const jitter = (rand() * 2 - 1) * opts.jitterMs;
    times.push(Math.max(0, (i * 1000) / fs + jitter));
  }
  return times.sort((a, b) => a - b);
}

/** Pure cosine pulse at a fixed heart rate. */
export function cosinePulse(timesSec: number[], bpm: number): number[] {
  const f = bpm / 60;
  return timesSec.map((t) => Math.cos(2 * Math.PI * f * t));
}

/** Beat times (seconds) from a list of inter-beat intervals (ms). */
export function beatTimesFromIbis(ibisMs: number[], startSec = 0.5): number[] {
  const beats = [startSec];
  for (const ibi of ibisMs) beats.push((beats[beats.length - 1] ?? startSec) + ibi / 1000);
  return beats;
}

/**
 * A pulse whose peaks fall exactly on `beatTimesSec`: phase rises linearly by
 * 2π between consecutive beats, so cos(phase) peaks at each beat.
 */
export function pulseFromBeats(timesSec: number[], beatTimesSec: number[]): number[] {
  const first = beatTimesSec[0] ?? 0;
  const last = beatTimesSec[beatTimesSec.length - 1] ?? 0;
  const firstIbi = (beatTimesSec[1] ?? first + 1) - first;
  const lastIbi = last - (beatTimesSec[beatTimesSec.length - 2] ?? last - 1);
  let k = 0;
  return timesSec.map((t) => {
    if (t < first) return Math.cos((2 * Math.PI * (t - first)) / firstIbi);
    if (t >= last) return Math.cos((2 * Math.PI * (t - last)) / lastIbi);
    while (k < beatTimesSec.length - 2 && t >= (beatTimesSec[k + 1] ?? Infinity)) k++;
    const start = beatTimesSec[k] ?? 0;
    const end = beatTimesSec[k + 1] ?? start + 1;
    return Math.cos((2 * Math.PI * (t - start)) / (end - start));
  });
}

/** Adds seeded white noise with the given standard deviation. */
export function withNoise(signal: number[], sd: number, seed: number): number[] {
  const rand = seededRandom(seed);
  return signal.map((v) => v + sd * gaussian(rand));
}

/**
 * Skin-like RGB channel means: a common intensity term (lighting) multiplies
 * every channel, and the pulse modulates each channel by a different, small
 * amount (strongest in green), as in the dichromatic skin model.
 */
export function rgbFromPulse(
  pulse: number[],
  opts: { intensity?: number[]; pulseStrength?: number; noiseSd?: number; seed?: number } = {},
): { r: number[]; g: number[]; b: number[] } {
  const strength = opts.pulseStrength ?? 0.004;
  const weights = { r: 0.33, g: 0.77, b: 0.53 };
  const base = { r: 180, g: 120, b: 100 };
  const rand = seededRandom(opts.seed ?? 1);
  const noise = () => (opts.noiseSd ? opts.noiseSd * gaussian(rand) : 0);
  const channel = (key: 'r' | 'g' | 'b') =>
    pulse.map((p, i) => base[key] * (opts.intensity?.[i] ?? 1) * (1 + strength * weights[key] * p) + noise());
  return { r: channel('r'), g: channel('g'), b: channel('b') };
}
