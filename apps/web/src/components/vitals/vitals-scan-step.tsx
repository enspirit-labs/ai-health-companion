'use client';

import { useEffect, useRef } from 'react';
import type { VitalsResult } from '@aidoctor/shared';

import { MediaErrorState } from '@/components/media-error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useMessages } from '@/lib/i18n/language-provider';
import { vitalsMessages } from '@/lib/i18n/messages/vitals';
import { useMediaStream } from '@/lib/media/use-media-stream';
import { cameraErrorMessage, requestCameraStream } from '@/lib/media/user-media';
import type { ComputedVitals } from '@/lib/vitals/compute-vitals';
import { useRppgCapture, VITALS_SCAN_DURATION_MS } from '@/lib/vitals/use-rppg-capture';

/**
 * The 60-second scan: a large camera preview so the user can frame their
 * face, with live readings and guidance beside it (stacked on phones). The
 * video is processed on the device by useRppgCapture and never uploaded.
 */
export function VitalsScanStep({
  context,
  onDone,
  onCancel,
}: {
  context: VitalsResult['context'];
  onDone: (outcome: ComputedVitals) => void;
  onCancel: () => void;
}) {
  const messages = useMessages(vitalsMessages);
  const t = messages.scan;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { ready, error } = useMediaStream({ acquire: requestCameraStream, mapError: cameraErrorMessage, videoRef });
  const capture = useRppgCapture();
  const started = useRef(false);
  const reported = useRef(false);

  useEffect(() => {
    if (!ready || !videoRef.current || started.current) return;
    started.current = true;
    void capture.start(videoRef.current, context);
  }, [ready, capture, context]);

  useEffect(() => {
    if (capture.status === 'done' && capture.outcome && !reported.current) {
      reported.current = true;
      onDone(capture.outcome);
    }
  }, [capture.status, capture.outcome, onDone]);

  const guidance =
    capture.status === 'loading' || capture.status === 'idle'
      ? t.loading
      : !capture.faceFound
        ? t.noFace
        : capture.status === 'positioning'
          ? t.positioning
          : capture.lightingIssue === 'too_dark'
            ? t.tooDark
            : capture.lightingIssue === 'too_bright'
              ? t.tooBright
              : capture.moving
                ? t.moving
                : capture.foreheadCovered
                  ? t.foreheadCovered
                  : t.keepStill;

  const secondsLeft = Math.ceil(((1 - capture.progress) * VITALS_SCAN_DURATION_MS) / 1000);
  const { heartRateBpm, breathingRateBrpm } = capture.live;
  const scanning = capture.status === 'scanning';

  return (
    <section aria-labelledby="vitals-scan-title" className="flex flex-col gap-4">
      <h2 id="vitals-scan-title" className="text-lg font-semibold">
        {t.title}
      </h2>
      <div className="grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-start">
        {error ? (
          <MediaErrorState error={error} />
        ) : (
          <video
            ref={videoRef}
            aria-label={t.videoLabel}
            // Mirrored like a selfie camera, so moving left moves the image left.
            className="aspect-[3/4] max-h-[75vh] w-full -scale-x-100 rounded-2xl bg-muted object-cover sm:aspect-[4/3] md:aspect-[3/4]"
            autoPlay
            playsInline
            muted
          />
        )}

        <div className="flex flex-col gap-4">
          {capture.status === 'error' ? (
            <p role="alert" className="text-sm text-destructive">
              {t.trackingError}
            </p>
          ) : (
            <>
              <p role="status" className="rounded-lg bg-muted px-3 py-2 text-sm">
                {guidance}
              </p>
              <div className="flex flex-col gap-1">
                <Progress value={Math.round(capture.progress * 100)} aria-label={t.progressLabel} />
                <p className="text-right text-xs text-muted-foreground tabular-nums">{t.secondsLeft(secondsLeft)}</p>
              </div>
            </>
          )}

          <section aria-labelledby="vitals-live-title" className="rounded-xl border">
            <h3 id="vitals-live-title" className="border-b px-4 py-2 text-sm font-medium">
              {t.liveHeading}
            </h3>
            <dl className="flex flex-col divide-y" aria-live="polite">
              <LiveValue
                label={t.heartRate}
                value={heartRateBpm !== null ? messages.results.bpm(heartRateBpm) : null}
                placeholder={scanning ? t.findingPulse : '—'}
                large
              />
              <LiveValue
                label={t.breathingRate}
                value={breathingRateBrpm !== null ? messages.results.brpm(breathingRateBrpm) : null}
                placeholder={t.breathingSoon}
              />
              <LiveValue label={t.relaxation} badge={messages.results.beta} value={null} placeholder={t.relaxationAtEnd} />
            </dl>
          </section>
          <p className="text-xs text-muted-foreground">{t.liveNote}</p>

          <Button
            variant="outline"
            onClick={() => {
              capture.cancel();
              onCancel();
            }}
          >
            {t.cancel}
          </Button>
        </div>
      </div>
    </section>
  );
}

function LiveValue({
  label,
  value,
  placeholder,
  badge,
  large,
}: {
  label: string;
  value: string | null;
  placeholder: string;
  badge?: string;
  large?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 px-4 py-3">
      <dt className="flex items-center gap-2 text-sm text-muted-foreground">
        {label}
        {badge ? <Badge variant="secondary">{badge}</Badge> : null}
      </dt>
      <dd className={value ? `font-semibold tabular-nums ${large ? 'text-2xl' : 'text-lg'}` : 'text-sm text-muted-foreground'}>
        {value ?? placeholder}
      </dd>
    </div>
  );
}
