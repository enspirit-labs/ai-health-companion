'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { VitalsResult } from '@aidoctor/shared';

import { getFaceLandmarker } from '@/lib/cv/face-landmarker-loader';
import {
  computeLiveReadings,
  computeVitals,
  type ComputedVitals,
  type LightingIssue,
  type LiveReadings,
  type RgbSample,
} from './compute-vitals';
import { evaluateFaceLighting, faceRegionPolygons, sampleSkinRegions, type FaceRegionPolygons } from './roi-sampler';

export const VITALS_SCAN_DURATION_MS = 60_000;
/**
 * The scan clock starts only once a face has been tracked continuously for
 * this long. Absorbs the first slow face-mesh passes and the user settling
 * into frame, which in the first release left a long frame gap at the start
 * that failed the timing check.
 */
export const VITALS_WARMUP_MS = 1_500;

/** Frames are read at this width: enough skin pixels per region, cheap enough for low-end phones. */
const SAMPLE_WIDTH = 160;
/** The face mesh runs on every Nth frame; regions are reused in between. */
const LANDMARK_EVERY_N_FRAMES = 2;
const LIGHTING_EVERY_N_FRAMES = 15;
/** Live readings are recomputed this often. */
const LIVE_UPDATE_EVERY_MS = 1_000;
/** The live heart rate shown is the median of this many recent estimates, so it doesn't jump. */
const LIVE_SMOOTHING = 3;
/** Nose-tip landmark, the motion reference. */
const NOSE_TIP = 1;
/** Mean nose-tip movement per landmark pass (normalized units) treated as heavy motion. */
const HEAVY_MOTION_STEP = 0.01;
/** Motion score above which the live guidance asks the user to keep still. */
const MOVING_SCORE = 0.5;
/** Weight of the newest motion step in the live moving estimate (~1 s memory at 15 passes/s). */
const MOTION_EMA_ALPHA = 0.1;
/** Share of face-lighting checks that must pass for the scan's lighting to be OK. */
const LIGHTING_PASS_SHARE = 0.8;

export type RppgCaptureStatus = 'idle' | 'loading' | 'positioning' | 'scanning' | 'done' | 'error';

export interface RppgCaptureState {
  status: RppgCaptureStatus;
  /** 0–1 through the scan; stays 0 while positioning. */
  progress: number;
  faceFound: boolean;
  foreheadCovered: boolean;
  lightingOk: boolean;
  /** The latest face-lighting problem, for live guidance. */
  lightingIssue: LightingIssue | null;
  /** True while the user is moving too much, for live guidance. */
  moving: boolean;
  live: LiveReadings;
  outcome: ComputedVitals | null;
  error: string | null;
}

const NO_LIVE: LiveReadings = { heartRateBpm: null, breathingRateBrpm: null };

const INITIAL: RppgCaptureState = {
  status: 'idle',
  progress: 0,
  faceFound: false,
  foreheadCovered: false,
  lightingOk: true,
  lightingIssue: null,
  moving: false,
  live: NO_LIVE,
  outcome: null,
  error: null,
};

type FrameCallbackVideo = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: (now: number, meta: { mediaTime: number; captureTime?: number }) => void) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? (sorted[mid] as number) : ((sorted[mid - 1] as number) + (sorted[mid] as number)) / 2;
}

/**
 * Runs a Vitals Scan on a live <video> element, entirely on the device
 * Each frame is drawn into a small canvas, reduced to three
 * skin-colour means and dropped: no frame, image or video is kept or
 * uploaded. Uses requestVideoFrameCallback timestamps where the browser has
 * them (real capture times, not an assumed frame rate).
 *
 * The clock starts once the face has been steady for VITALS_WARMUP_MS. While
 * scanning, live readings update about once a second and the guidance says
 * what to fix (face lost, lighting, movement). After VITALS_SCAN_DURATION_MS
 * the samples are turned into a VitalsResult plus the reasons, if any, a
 * reading could not be trusted.
 */
export function useRppgCapture() {
  const [state, setState] = useState<RppgCaptureState>(INITIAL);
  const stopRef = useRef<(() => void) | null>(null);

  const cancel = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setState(INITIAL);
  }, []);

  useEffect(() => () => stopRef.current?.(), []);

  const start = useCallback(async (video: FrameCallbackVideo, context: VitalsResult['context']) => {
    stopRef.current?.();
    setState({ ...INITIAL, status: 'loading' });

    let landmarker: Awaited<ReturnType<typeof getFaceLandmarker>>;
    try {
      landmarker = await getFaceLandmarker();
    } catch {
      setState({ ...INITIAL, status: 'error', error: 'face-tracking-unavailable' });
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      setState({ ...INITIAL, status: 'error', error: 'canvas-unavailable' });
      return;
    }

    const samples: RgbSample[] = [];
    let polygons: FaceRegionPolygons | null = null;
    let lastNose: { x: number; y: number } | null = null;
    let motionTotal = 0;
    let motionSteps = 0;
    let motionEma = 0;
    let lightingChecks = 0;
    let darkChecks = 0;
    let brightChecks = 0;
    let lightingIssue: LightingIssue | null = null;
    let scanFrames = 0;
    let faceMissingFrames = 0;
    let frame = 0;
    let faceSince: number | null = null;
    let startedAt: number | null = null;
    let lastLiveAt = 0;
    const liveHeartRates: (number | null)[] = [];
    let live: LiveReadings = NO_LIVE;
    let stopped = false;
    let handle = 0;

    const schedule = () => {
      if (stopped) return;
      if (video.requestVideoFrameCallback) handle = video.requestVideoFrameCallback(onFrame);
      else handle = requestAnimationFrame((now) => onFrame(now, { mediaTime: now / 1000 }));
    };

    const finish = () => {
      stopped = true;
      const motion = motionSteps > 0 ? Math.min(1, motionTotal / motionSteps / HEAVY_MOTION_STEP) : 1;
      const lightingFails = darkChecks + brightChecks;
      const lightingOk = lightingChecks === 0 || (lightingChecks - lightingFails) / lightingChecks >= LIGHTING_PASS_SHARE;
      const outcome = computeVitals(samples, {
        motion,
        lightingOk,
        lightingIssue: lightingOk ? null : darkChecks >= brightChecks ? 'too_dark' : 'too_bright',
        faceMissingFraction: scanFrames > 0 ? faceMissingFrames / scanFrames : 0,
        context,
      });
      setState((s) => ({ ...s, status: 'done', progress: 1, lightingOk, outcome }));
    };

    const onFrame = (now: number, meta: { mediaTime: number; captureTime?: number }) => {
      if (stopped || video.videoWidth === 0) return schedule();
      const tMs = meta.captureTime ?? meta.mediaTime * 1000;
      frame += 1;

      const height = Math.round((video.videoHeight / video.videoWidth) * SAMPLE_WIDTH);
      canvas.width = SAMPLE_WIDTH;
      canvas.height = height;
      ctx.drawImage(video, 0, 0, SAMPLE_WIDTH, height);
      const image = ctx.getImageData(0, 0, SAMPLE_WIDTH, height);

      if (frame % LANDMARK_EVERY_N_FRAMES === 1 || !polygons) {
        const detection = landmarker.detectForVideo(video, now);
        const face = detection.faceLandmarks[0];
        polygons = face ? faceRegionPolygons(face) : null;
        const nose = face?.[NOSE_TIP];
        if (nose && lastNose) {
          const step = Math.hypot(nose.x - lastNose.x, nose.y - lastNose.y);
          motionEma = MOTION_EMA_ALPHA * Math.min(1, step / HEAVY_MOTION_STEP) + (1 - MOTION_EMA_ALPHA) * motionEma;
          if (startedAt !== null) {
            motionTotal += step;
            motionSteps += 1;
          }
        }
        lastNose = nose ?? null;
      }

      // Warm-up: wait for a steady face before the clock starts.
      if (startedAt === null) {
        faceSince = polygons ? (faceSince ?? tMs) : null;
        if (faceSince !== null && tMs - faceSince >= VITALS_WARMUP_MS) {
          startedAt = tMs;
        } else {
          setState((s) => ({ ...s, status: 'positioning', progress: 0, faceFound: polygons !== null, moving: false }));
          return schedule();
        }
      }

      scanFrames += 1;
      if (!polygons) faceMissingFrames += 1;

      if (polygons && frame % LIGHTING_EVERY_N_FRAMES === 0) {
        lightingChecks += 1;
        lightingIssue = evaluateFaceLighting(image, polygons);
        if (lightingIssue === 'too_dark') darkChecks += 1;
        if (lightingIssue === 'too_bright') brightChecks += 1;
      }

      const sample = polygons ? sampleSkinRegions(image, polygons) : null;
      if (sample?.combined) samples.push({ tMs, ...sample.combined });

      if (tMs - lastLiveAt >= LIVE_UPDATE_EVERY_MS) {
        lastLiveAt = tMs;
        const next = computeLiveReadings(samples);
        liveHeartRates.push(next.heartRateBpm);
        if (liveHeartRates.length > LIVE_SMOOTHING) liveHeartRates.shift();
        const smoothed = median(liveHeartRates.filter((v): v is number => v !== null));
        live = { heartRateBpm: smoothed, breathingRateBrpm: next.breathingRateBrpm ?? live.breathingRateBrpm };
      }

      const progress = Math.min(1, (tMs - startedAt) / VITALS_SCAN_DURATION_MS);
      setState((s) => ({
        ...s,
        status: 'scanning',
        progress,
        faceFound: polygons !== null,
        foreheadCovered: sample?.foreheadCovered ?? false,
        lightingIssue,
        moving: motionEma > MOVING_SCORE,
        live,
      }));

      if (progress >= 1) finish();
      else schedule();
    };

    stopRef.current = () => {
      stopped = true;
      if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(handle);
      else cancelAnimationFrame(handle);
    };
    schedule();
  }, []);

  return { ...state, start, cancel };
}
