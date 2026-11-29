/**
 * Signal-processing building blocks for the Vitals Scan. Pure
 * functions over plain number arrays, so the same code runs in the browser
 * (on-device processing) and in tests. No frames or images ever reach here:
 * callers pass per-frame RGB means of skin regions.
 */

export function mean(x: readonly number[]): number {
  if (x.length === 0) return 0;
  let s = 0;
  for (const v of x) s += v;
  return s / x.length;
}

export function std(x: readonly number[]): number {
  if (x.length === 0) return 0;
  const m = mean(x);
  let s = 0;
  for (const v of x) s += (v - m) * (v - m);
  return Math.sqrt(s / x.length);
}

function nextPow2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

/** In-place iterative radix-2 FFT. `re` and `im` must have a power-of-two length. */
function fft(re: Float64Array, im: Float64Array, inverse = false): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j] as number, re[i] as number];
      [im[i], im[j]] = [im[j] as number, im[i] as number];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const angle = ((inverse ? 2 : -2) * Math.PI) / len;
    const wr = Math.cos(angle);
    const wi = Math.sin(angle);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k;
        const b = a + len / 2;
        const xr = (re[b] as number) * cr - (im[b] as number) * ci;
        const xi = (re[b] as number) * ci + (im[b] as number) * cr;
        re[b] = (re[a] as number) - xr;
        im[b] = (im[a] as number) - xi;
        re[a] = (re[a] as number) + xr;
        im[a] = (im[a] as number) + xi;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = nr;
      }
    }
  }
  if (inverse) {
    for (let i = 0; i < n; i++) {
      re[i] = (re[i] as number) / n;
      im[i] = (im[i] as number) / n;
    }
  }
}

/**
 * Linearly interpolates samples taken at uneven times (ms) onto an even grid
 * at `fs` Hz, starting at the first sample. Camera frames arrive unevenly
 * (dropped frames, jitter), and every spectral step below assumes even spacing.
 */
export function resampleUniform(timesMs: readonly number[], values: readonly number[], fs: number): number[] {
  const n = Math.min(timesMs.length, values.length);
  if (n < 2) return [];
  const start = timesMs[0] as number;
  const end = timesMs[n - 1] as number;
  const step = 1000 / fs;
  const count = Math.floor((end - start) / step) + 1;
  const out: number[] = new Array(count);
  let j = 0;
  for (let i = 0; i < count; i++) {
    const t = start + i * step;
    while (j < n - 2 && (timesMs[j + 1] as number) < t) j++;
    const t0 = timesMs[j] as number;
    const t1 = timesMs[j + 1] as number;
    const v0 = values[j] as number;
    const v1 = values[j + 1] as number;
    out[i] = t1 === t0 ? v0 : v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
  }
  return out;
}

/**
 * Smoothness-priors detrending (Tarvainen et al., 2002): subtracts the trend
 * z solving (I + λ²DᵀD) z = x, where D is the second-difference operator.
 * The system is pentadiagonal, so it is solved in O(n) by banded elimination.
 */
export function detrend(x: readonly number[], lambda = 100): number[] {
  const n = x.length;
  if (n < 3) return x.map((v) => v - mean(x));
  const l2 = lambda * lambda;
  // Band storage: a[i][k] holds A[i][i + k - 2] for k = 0..4.
  const a = Array.from({ length: n }, () => new Float64Array(5));
  const add = (i: number, j: number, v: number) => {
    const row = a[i] as Float64Array;
    row[j - i + 2] = (row[j - i + 2] as number) + v;
  };
  for (let i = 0; i < n; i++) add(i, i, 1);
  // DᵀD accumulated row by row of D: each row is [1, -2, 1] at columns r, r+1, r+2.
  const coeffs = [1, -2, 1];
  for (let r = 0; r < n - 2; r++) {
    for (let p = 0; p < 3; p++) {
      for (let q = 0; q < 3; q++) add(r + p, r + q, l2 * (coeffs[p] as number) * (coeffs[q] as number));
    }
  }
  const b = Float64Array.from(x);
  const get = (i: number, j: number) => (a[i] as Float64Array)[j - i + 2] as number;
  const set = (i: number, j: number, v: number) => {
    (a[i] as Float64Array)[j - i + 2] = v;
  };
  for (let i = 0; i < n; i++) {
    const pivot = get(i, i);
    for (let r = i + 1; r <= Math.min(i + 2, n - 1); r++) {
      const factor = get(r, i) / pivot;
      if (factor === 0) continue;
      for (let j = i; j <= Math.min(i + 2, n - 1); j++) set(r, j, get(r, j) - factor * get(i, j));
      b[r] = (b[r] as number) - factor * (b[i] as number);
    }
  }
  const z = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i] as number;
    for (let j = i + 1; j <= Math.min(i + 2, n - 1); j++) s -= get(i, j) * (z[j] as number);
    z[i] = s / get(i, i);
  }
  return x.map((v, i) => v - (z[i] as number));
}

/** Zero-phase band-pass by masking FFT bins outside [lowHz, highHz]. */
export function bandpass(x: readonly number[], fs: number, lowHz: number, highHz: number): number[] {
  const n = x.length;
  if (n === 0) return [];
  const m = mean(x);
  const size = nextPow2(n);
  const re = new Float64Array(size);
  const im = new Float64Array(size);
  for (let i = 0; i < n; i++) re[i] = (x[i] as number) - m;
  fft(re, im);
  for (let k = 0; k < size; k++) {
    const f = (Math.min(k, size - k) * fs) / size;
    if (f < lowHz || f > highHz) {
      re[k] = 0;
      im[k] = 0;
    }
  }
  fft(re, im, true);
  return Array.from(re.subarray(0, n));
}

export interface SpectralPeak {
  frequencyHz: number;
  /** Fraction of in-band power within ±0.1 Hz of the peak (0–1). */
  prominence: number;
}

interface Spectrum {
  freqs: Float64Array;
  power: Float64Array;
}

/** Hann-windowed, zero-padded power spectrum (fine frequency grid). */
function powerSpectrum(x: readonly number[], fs: number): Spectrum | null {
  const n = x.length;
  if (n < 4 || std(x) === 0) return null;
  const m = mean(x);
  const size = Math.max(8192, nextPow2(n));
  const re = new Float64Array(size);
  const im = new Float64Array(size);
  for (let i = 0; i < n; i++) {
    const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
    re[i] = ((x[i] as number) - m) * w;
  }
  fft(re, im);
  const half = size / 2;
  const freqs = new Float64Array(half);
  const power = new Float64Array(half);
  for (let k = 0; k < half; k++) {
    freqs[k] = (k * fs) / size;
    power[k] = (re[k] as number) ** 2 + (im[k] as number) ** 2;
  }
  return { freqs, power };
}

/**
 * Strongest frequency in [lowHz, highHz], refined by parabolic interpolation
 * between neighbouring bins. Null for empty, too-short or constant input.
 */
export function spectralPeak(x: readonly number[], fs: number, lowHz: number, highHz: number): SpectralPeak | null {
  const spec = powerSpectrum(x, fs);
  if (!spec) return null;
  const { freqs, power } = spec;
  let best = -1;
  let total = 0;
  for (let k = 1; k < freqs.length - 1; k++) {
    const f = freqs[k] as number;
    if (f < lowHz || f > highHz) continue;
    total += power[k] as number;
    if (best < 0 || (power[k] as number) > (power[best] as number)) best = k;
  }
  if (best < 0 || total === 0) return null;
  const y0 = power[best - 1] as number;
  const y1 = power[best] as number;
  const y2 = power[best + 1] as number;
  const denom = y0 - 2 * y1 + y2;
  const delta = denom === 0 ? 0 : (0.5 * (y0 - y2)) / denom;
  const binHz = (freqs[1] as number) - (freqs[0] as number);
  const frequencyHz = (freqs[best] as number) + delta * binHz;
  let near = 0;
  for (let k = 0; k < freqs.length; k++) {
    const f = freqs[k] as number;
    if (f >= lowHz && f <= highHz && Math.abs(f - frequencyHz) <= 0.1) near += power[k] as number;
  }
  return { frequencyHz, prominence: near / total };
}

/**
 * Spectral SNR in dB (de Haan & Jeanne, 2013): power within ±0.1 Hz of the
 * fundamental and ±0.2 Hz of its first harmonic, over the remaining power in
 * [lowHz, highHz].
 */
export function spectralSnrDb(x: readonly number[], fs: number, f0Hz: number, lowHz: number, highHz: number): number {
  const spec = powerSpectrum(x, fs);
  if (!spec) return -Infinity;
  let signal = 0;
  let noise = 0;
  for (let k = 0; k < spec.freqs.length; k++) {
    const f = spec.freqs[k] as number;
    if (f < lowHz || f > highHz) continue;
    const p = spec.power[k] as number;
    if (Math.abs(f - f0Hz) <= 0.1 || Math.abs(f - 2 * f0Hz) <= 0.2) signal += p;
    else noise += p;
  }
  if (noise === 0) return signal > 0 ? Infinity : -Infinity;
  return 10 * Math.log10(signal / noise);
}

/**
 * Plane-Orthogonal-to-Skin projection (Wang, den Brinker, Stuijk & de Haan,
 * 2017, IEEE TBME). Within each ~1.6 s window the channels are divided by
 * their mean (cancelling lighting intensity), projected onto
 * S1 = G − B and S2 = G + B − 2R, combined as h = S1 + (σ1/σ2)·S2 and
 * overlap-added. Returns a zero-mean pulse signal the same length as the input.
 */
export function posProject(
  r: readonly number[],
  g: readonly number[],
  b: readonly number[],
  fs: number,
  windowSec = 1.6,
): number[] {
  const n = Math.min(r.length, g.length, b.length);
  const out = new Array<number>(n).fill(0);
  const l = Math.max(2, Math.round(windowSec * fs));
  if (n < l) return out;
  for (let start = 0; start + l <= n; start++) {
    const rw = r.slice(start, start + l);
    const gw = g.slice(start, start + l);
    const bw = b.slice(start, start + l);
    const mr = mean(rw);
    const mg = mean(gw);
    const mb = mean(bw);
    if (mr === 0 || mg === 0 || mb === 0) continue;
    const s1: number[] = new Array(l);
    const s2: number[] = new Array(l);
    for (let i = 0; i < l; i++) {
      const rn = (rw[i] as number) / mr;
      const gn = (gw[i] as number) / mg;
      const bn = (bw[i] as number) / mb;
      s1[i] = gn - bn;
      s2[i] = gn + bn - 2 * rn;
    }
    const sd1 = std(s1);
    const sd2 = std(s2);
    if (sd1 === 0 && sd2 === 0) continue;
    const alpha = sd2 === 0 ? 0 : sd1 / sd2;
    const h = s1.map((v, i) => v + alpha * (s2[i] as number));
    const mh = mean(h);
    for (let i = 0; i < l; i++) out[start + i] = (out[start + i] as number) + (h[i] as number) - mh;
  }
  return out;
}
