'use client';

import { useId } from 'react';
import type { VitalsResult } from '@aidoctor/shared';

import { Button } from '@/components/ui/button';
import { useMessages } from '@/lib/i18n/language-provider';
import { vitalsMessages } from '@/lib/i18n/messages/vitals';

/**
 * Asks whether to send this scan's numbers to the AI for an explanation, and
 * lists exactly which fields would go (AC6). The list is built from
 * the result itself, so it can't drift from what is actually sent. Either
 * choice saves the scan.
 */
export function VitalsConsentCard({
  result,
  isSubmitting,
  onChoose,
}: {
  result: VitalsResult;
  isSubmitting: boolean;
  onChoose: (aiExplanation: boolean) => void;
}) {
  const t = useMessages(vitalsMessages).consent;
  const titleId = useId();
  const v = result.vitals;
  const fields = [
    v.heartRateBpm && t.fields.heartRate,
    v.respiratoryRateBrpm && t.fields.breathingRate,
    v.relaxationLevel && t.fields.relaxation,
    v.bloodPressure && t.fields.bloodPressure,
    v.spo2Pct && t.fields.spo2,
    t.fields.quality,
    result.context.ageBand && t.fields.ageBand,
    t.fields.context,
  ].filter((f): f is string => Boolean(f));

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3 rounded-xl border p-4">
      <h3 id={titleId} className="font-medium">
        {t.title}
      </h3>
      <p className="text-sm text-muted-foreground">{t.intro}</p>
      <p className="text-sm font-medium">{t.fieldsHeading}</p>
      <ul className="list-disc pl-5 text-sm">
        {fields.map((field) => (
          <li key={field}>{field}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button disabled={isSubmitting} onClick={() => onChoose(true)}>
          {t.accept}
        </Button>
        <Button variant="outline" disabled={isSubmitting} onClick={() => onChoose(false)}>
          {t.decline}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{t.savedEitherWay}</p>
    </section>
  );
}
