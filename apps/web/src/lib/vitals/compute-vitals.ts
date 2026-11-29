import {
  assessSignalQuality,
  bandpass,
  computeRmssd,
  detectBeats,
  detrend,
  estimateHeartRate,
  estimateRespiratoryRate,
  HEART_RATE_BAND_HZ,
  posProject,
  relaxationLevel,
  resampleUniform,
  SIGNAL_QUALITY_THRESHOLDS,
  spectralPeak,
  spectralSnrDb,
  VitalsResultSchema,
  type BloodPressure,
  type SignalQuality,
  type VitalsResult,
} from '@aidoctor/shared';

/** One frame's skin colour: the combined region mean and its real capture time. */
export interface RgbSample {
  tMs: number;
  r: number;
  g: number;
  b: number;
}

/**
 * Why a scan's camera readings could not be trusted, most actionable first.
 * Shown on the device only (live and on the results); never sent anywhere,
 * so the strict VitalsResult schema is unchanged.
 */
export const SCAN_ISSUES = ['face_lost', 'too_dark', 'too_bright', 'moving', 'camera_slow', 'weak_pulse'] as const;
export type ScanIssue = (typeof SCAN_ISSUES)[number];

export type LightingIssue = 'too_dark' | 'too_bright';

export interface ComputeVitalsOptions {
  /** Mean motion score over the scan, 0 (still) to 1 (heavy). */
  motion: number;
  lightingOk: boolean;
  /** The most common lighting failure, when lighting was not OK. */
  lightingIssue?: LightingIssue | null;
  /** Share of scan frames (0–1) in which no face was tracked. */
  faceMissingFraction?: number;
  context: VitalsResult['context'];
  deviceReadings?: { bloodPressure?: BloodPressure | null; spo2Pct?: number | null };
}

export interface ComputedVitals {
  result: VitalsResult;
  quality: SignalQuality;
  /** Empty for a clean scan; otherwise what to fix before scanning again. */
  issues: ScanIssue[];
}

/** Values shown while the scan runs. Null until there is enough clean signal. */
export interface LiveReadings {
  heartRateBpm: number | null;
  breathingRateBrpm: number | null;
}

const FS = 30;
/** The live heart rate follows this many recent seconds of signal. */
export const LIVE_HEART_RATE_WINDOW_SEC = 10;
/** No live heart rate before this much signal: the estimate is too jumpy. */
export const LIVE_HEART_RATE_MIN_SEC = 6;
/** A face missing in more than this share of frames is reported as lost. */
const FACE_LOST_FRACTION = 0.1;

const round1 = (v: number) => Math.round(v * 10) / 10;
const within = (v: number | null, min: number, max: number): v is number => v !== null && v >= min && v <= max;

/**
 * Turns a scan's per-frame skin colours into the Vitals result, entirely on
 * the device. Frames are resampled onto an even 30 Hz grid from
 * their real timestamps, the pulse is extracted with POS, and each measure is
 * kept only if the signal-quality check passes for it — otherwise it is null
 * and the screen says "not available this scan". The returned result holds
 * derived numbers only and is validated against the strict schema the server
 * enforces, so a bug here fails on the device rather than leaking data.
 */
export function computeVitals(samples: readonly RgbSample[], opts: ComputeVitalsOptions): ComputedVitals {
  const times = samples.map((s) => s.tMs);
  const { pulse, heartRate, beatTimes, breathing } = analyse(samples);
  // Edge beats are often cut off by the scan boundary.
  const rmssd = computeRmssd(beatTimes.slice(1, -1));

  const quality = assessSignalQuality({
    frameTimesMs: times,
    pulse,
    fs: FS,
    beatTimesSec: beatTimes,
    motion: opts.motion,
    lightingOk: opts.lightingOk,
  });

  const showHrv = quality.hrv && within(rmssd, 1, 300);
  const device = opts.deviceReadings ?? {};
  const result: VitalsResult = {
    measurement: {
      durationSec: round1(Math.max(0, quality.durationSec)),
      method: 'rppg-pos',
      effectiveFps: round1(Math.max(0, Math.min(120, quality.effectiveFps))),
    },
    quality: {
      overall: quality.overall,
      motion: opts.motion < 0.2 ? 'LOW' : opts.motion <= 0.5 ? 'MEDIUM' : 'HIGH',
      lighting: opts.lightingOk ? 'OK' : 'POOR',
    },
    vitals: {
      heartRateBpm: quality.heartRate && within(heartRate, 30, 220) ? { value: round1(heartRate), source: 'CAMERA' } : null,
      respiratoryRateBrpm:
        quality.respiratoryRate && within(breathing, 4, 40) ? { value: round1(breathing), source: 'CAMERA' } : null,
      hrvRmssdMs: showHrv ? { value: round1(rmssd as number), source: 'CAMERA' } : null,
      relaxationLevel:
        showHrv && opts.context.ageBand
          ? { value: relaxationLevel(rmssd as number, opts.context.ageBand), source: 'CAMERA' }
          : null,
      bloodPressure: device.bloodPressure ? { value: device.bloodPressure, source: 'DEVICE_ENTERED' } : null,
      spo2Pct: device.spo2Pct !== undefined && device.spo2Pct !== null ? { value: device.spo2Pct, source: 'DEVICE_ENTERED' } : null,
    },
    context: opts.context,
  };

  return { result: VitalsResultSchema.parse(result), quality, issues: scanIssues(quality, opts) };
}

/** The pulse and the measures derived from it, shared by the final result and the live readings. */
function analyse(samples: readonly RgbSample[]) {
  const times = samples.map((s) => s.tMs);
  const r = resampleUniform(times, samples.map((s) => s.r), FS);
  const g = resampleUniform(times, samples.map((s) => s.g), FS);
  const b = resampleUniform(times, samples.map((s) => s.b), FS);

  const pulse = posProject(r, g, b, FS);
  const heartRate = estimateHeartRate(pulse, FS);
  const [low, high] = HEART_RATE_BAND_HZ;
  const filtered = pulse.length > 0 ? bandpass(detrend(pulse), FS, low, high) : [];
  const beatTimes = detectBeats(filtered, FS);
  const beats = beatTimes.map((t) => ({ timeSec: t, amplitude: filtered[Math.round(t * FS)] ?? 0 }));

  const gMean = g.length > 0 ? g.reduce((s, v) => s + v, 0) / g.length : 1;
  const breathing = estimateRespiratoryRate(
    g.map((v) => v / gMean),
    FS,
    beats,
  );
  return { pulse, heartRate, beatTimes, breathing };
}

/** Spectral SNR of the pulse, the same measure the signal-quality check gates on. */
function pulseSnrDb(pulse: readonly number[]): number {
  if (pulse.length < 4) return -Infinity;
  const [low, high] = HEART_RATE_BAND_HZ;
  const filtered = bandpass(detrend(pulse), FS, low, high + 0.5);
  const peak = spectralPeak(filtered, FS, low, high);
  return peak ? spectralSnrDb(filtered, FS, peak.frequencyHz, low, high + 0.5) : -Infinity;
}

function scanIssues(quality: SignalQuality, opts: ComputeVitalsOptions): ScanIssue[] {
  const t = SIGNAL_QUALITY_THRESHOLDS;
  const issues: ScanIssue[] = [];
  if ((opts.faceMissingFraction ?? 0) > FACE_LOST_FRACTION) issues.push('face_lost');
  if (!opts.lightingOk) issues.push(opts.lightingIssue ?? 'too_dark');
  if (opts.motion > t.maxMotion) issues.push('moving');
  if (quality.effectiveFps < t.minEffectiveFps || quality.maxGapMs > t.maxFrameGapMs) issues.push('camera_slow');
  // A weak pulse is only worth naming when nothing more specific explains it.
  if (issues.length === 0 && (quality.snrDb < t.passSnrDb || quality.unsteadyTiming)) issues.push('weak_pulse');
  return issues;
}

/**
 * The readings shown while the scan runs: a heart rate from the
 * last LIVE_HEART_RATE_WINDOW_SEC seconds once there are
 * LIVE_HEART_RATE_MIN_SEC of signal, and a breathing rate once there are
 * enough seconds for it. Each is shown only if its signal passes the same
 * SNR bar as the final result, so the screen shows nothing rather than a
 * guess. The final result still comes from the whole scan via computeVitals.
 */
export function computeLiveReadings(samples: readonly RgbSample[]): LiveReadings {
  const none: LiveReadings = { heartRateBpm: null, breathingRateBrpm: null };
  if (samples.length < 2) return none;
  const lastMs = (samples[samples.length - 1] as RgbSample).tMs;
  const durationSec = (lastMs - (samples[0] as RgbSample).tMs) / 1000;
  if (durationSec < LIVE_HEART_RATE_MIN_SEC) return none;
  const t = SIGNAL_QUALITY_THRESHOLDS;

  const recent = samples.filter((s) => s.tMs >= lastMs - LIVE_HEART_RATE_WINDOW_SEC * 1000);
  const window = analyse(recent);
  const heartRateBpm =
    pulseSnrDb(window.pulse) >= t.passSnrDb && within(window.heartRate, 40, 180) ? round1(window.heartRate) : null;

  let breathingRateBrpm: number | null = null;
  if (heartRateBpm !== null && durationSec >= t.respiratoryRateMinSeconds) {
    const whole = analyse(samples);
    if (pulseSnrDb(whole.pulse) >= t.passSnrDb && within(whole.breathing, 4, 40)) breathingRateBrpm = round1(whole.breathing);
  }
  return { heartRateBpm, breathingRateBrpm };
}

/**
 * Sets the blood pressure and SpO₂ the user typed in from their own devices
 * after the scan. Camera measures are untouched; passing null removes a
 * reading. Validated against the strict schema, so an implausible reading
 * throws here rather than reaching the server.
 */
export function withDeviceReadings(
  result: VitalsResult,
  readings: { bloodPressure?: BloodPressure | null; spo2Pct?: number | null },
): VitalsResult {
  const vitals = { ...result.vitals };
  if (readings.bloodPressure !== undefined) {
    vitals.bloodPressure = readings.bloodPressure ? { value: readings.bloodPressure, source: 'DEVICE_ENTERED' } : null;
  }
  if (readings.spo2Pct !== undefined) {
    vitals.spo2Pct = readings.spo2Pct !== null ? { value: readings.spo2Pct, source: 'DEVICE_ENTERED' } : null;
  }
  return VitalsResultSchema.parse({ ...result, vitals });
}
