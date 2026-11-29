'use client';

import { useMemo, useRef, useState } from 'react';
import { classifyVitals, VITALS_COPY, type VitalsResult } from '@aidoctor/shared';

import { EscalationCard } from '@/components/escalation-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLanguage, useMessages } from '@/lib/i18n/language-provider';
import { vitalsMessages } from '@/lib/i18n/messages/vitals';
import { withDeviceReadings, type ComputedVitals } from '@/lib/vitals/compute-vitals';
import { VitalsConsentCard } from './vitals-consent-card';
import { VitalsDeviceForm, type DeviceReadings } from './vitals-device-form';

/** After this many scans without a heart rate, device entry is offered as the way forward. */
const FAILED_SCANS_BEFORE_DEVICE_EXIT = 2;

/**
 * The scan's local results, before anything is sent anywhere: each measure or
 * "not available this scan", optional device readings, an immediate seek-care
 * alert for urgent values (from the fixed rules, never the AI), and the
 * consent choice that saves the scan.
 */
export function VitalsResults({
  outcome,
  failedScans,
  isSubmitting,
  onScanAgain,
  onSubmit,
}: {
  outcome: ComputedVitals;
  failedScans: number;
  isSubmitting: boolean;
  onScanAgain: () => void;
  onSubmit: (result: VitalsResult, aiExplanation: boolean) => void;
}) {
  const t = useMessages(vitalsMessages).results;
  const { language } = useLanguage();
  const [device, setDevice] = useState<DeviceReadings>({ bloodPressure: null, spo2Pct: null });
  const deviceInputRef = useRef<HTMLInputElement>(null);

  const result = useMemo(() => withDeviceReadings(outcome.result, device), [outcome.result, device]);
  const classification = classifyVitals(result.vitals);
  const v = result.vitals;
  const anyCameraMissing = !v.heartRateBpm || !v.respiratoryRateBrpm || !v.relaxationLevel;
  const showDeviceExit = failedScans >= FAILED_SCANS_BEFORE_DEVICE_EXIT && !v.heartRateBpm;

  return (
    <section aria-labelledby="vitals-results-title" className="flex flex-col gap-5">
      <h2 id="vitals-results-title" className="text-lg font-semibold">
        {t.title}
      </h2>

      {classification.urgent ? (
        <EscalationCard kind="EMERGENCY">{VITALS_COPY[language].recommendations.urgent.detail}</EscalationCard>
      ) : null}

      <ul className="flex flex-col divide-y rounded-xl border">
        <Measure label={t.heartRate} value={v.heartRateBpm && t.bpm(v.heartRateBpm.value)} source={t.fromCamera} empty={t.notAvailable} />
        <Measure
          label={t.breathingRate}
          value={v.respiratoryRateBrpm && t.brpm(v.respiratoryRateBrpm.value)}
          source={t.fromCamera}
          empty={t.notAvailable}
        />
        <Measure
          label={t.relaxation}
          badge={t.beta}
          value={v.relaxationLevel && t.relaxationValue(v.relaxationLevel.value)}
          source={t.fromCamera}
          empty={t.notAvailable}
        />
        {v.bloodPressure ? (
          <Measure
            label={t.bloodPressure}
            value={t.bloodPressureValue(v.bloodPressure.value.systolic, v.bloodPressure.value.diastolic)}
            source={t.fromDevice}
            empty={t.notAvailable}
          />
        ) : null}
        {v.spo2Pct ? (
          <Measure label={t.spo2} value={t.spo2Value(v.spo2Pct.value)} source={t.fromDevice} empty={t.notAvailable} />
        ) : null}
        <Measure label={t.signalQuality} value={t.quality[result.quality.overall]} empty={t.notAvailable} />
      </ul>

      <p className="text-xs text-muted-foreground">{t.notMedical}</p>
      {anyCameraMissing && outcome.issues.length > 0 ? (
        <section aria-labelledby="vitals-issues-title" className="rounded-xl border bg-muted/40 p-4">
          <h3 id="vitals-issues-title" className="mb-2 text-sm font-medium">
            {t.issuesHeading}
          </h3>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
            {outcome.issues.map((issue) => (
              <li key={issue}>{t.issues[issue]}</li>
            ))}
          </ul>
        </section>
      ) : anyCameraMissing ? (
        <p className="text-sm text-muted-foreground">{t.retakeHint}</p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={onScanAgain}>
          {t.scanAgain}
        </Button>
        {showDeviceExit ? (
          <Button variant="secondary" onClick={() => deviceInputRef.current?.focus()}>
            {t.deviceExit}
          </Button>
        ) : null}
      </div>

      <VitalsDeviceForm ref={deviceInputRef} onSave={setDevice} />
      <VitalsConsentCard result={result} isSubmitting={isSubmitting} onChoose={(ai) => onSubmit(result, ai)} />
    </section>
  );
}

function Measure({
  label,
  value,
  source,
  badge,
  empty,
}: {
  label: string;
  value: string | null;
  source?: string;
  badge?: string;
  empty: string;
}) {
  return (
    <li aria-label={label} className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="flex flex-col">
        <span className="flex items-center gap-2 text-sm font-medium">
          {label}
          {badge ? <Badge variant="secondary">{badge}</Badge> : null}
        </span>
        {value && source ? <span className="text-xs text-muted-foreground">{source}</span> : null}
      </div>
      <span className={value ? 'text-base font-semibold tabular-nums' : 'text-sm text-muted-foreground'}>{value ?? empty}</span>
    </li>
  );
}
