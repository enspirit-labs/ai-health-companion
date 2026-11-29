'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ageBandForAge, type VitalsResult } from '@aidoctor/shared';

import { useHealthProfile } from '@/lib/health-profile/use-health-profile';
import type { ComputedVitals } from '@/lib/vitals/compute-vitals';
import { VitalsContextStep } from './vitals-context-step';
import { VitalsResults } from './vitals-results';
import { VitalsScanStep } from './vitals-scan-step';

type Stage = 'context' | 'scan' | 'results';

/**
 * The Vitals Scan: pre-scan questions, the on-device scan, then
 * the local results with optional device readings and the AI consent choice.
 * Nothing leaves the device until the user picks a consent option, and then
 * only the derived numbers, through `onSubmit`.
 */
export function VitalsFlow({
  isSubmitting,
  onSubmit,
}: {
  isSubmitting: boolean;
  onSubmit: (result: VitalsResult, aiExplanation: boolean) => void;
}) {
  const [stage, setStage] = useState<Stage>('context');
  const profileAge = useHealthProfile().data?.profile?.age ?? null;
  const [context, setContext] = useState<VitalsResult['context']>({
    recentActivity: false,
    recentCaffeine: false,
    ageBand: ageBandForAge(profileAge),
  });
  const ageTouched = useRef(false);

  // Prefill the age range from the onboarding profile once it loads, unless
  // the user has already picked one. Skipped profiles stay "Prefer not to say".
  useEffect(() => {
    if (ageTouched.current || profileAge === null) return;
    setContext((c) => (c.ageBand === null ? { ...c, ageBand: ageBandForAge(profileAge) } : c));
  }, [profileAge]);

  const changeContext = useCallback((next: VitalsResult['context']) => {
    setContext((prev) => {
      if (next.ageBand !== prev.ageBand) ageTouched.current = true;
      return next;
    });
  }, []);
  const [outcome, setOutcome] = useState<ComputedVitals | null>(null);
  const [failedScans, setFailedScans] = useState(0);

  const handleDone = useCallback((next: ComputedVitals) => {
    setOutcome(next);
    if (!next.result.vitals.heartRateBpm) setFailedScans((n) => n + 1);
    setStage('results');
  }, []);

  if (stage === 'scan') {
    return <VitalsScanStep context={context} onDone={handleDone} onCancel={() => setStage('context')} />;
  }

  if (stage === 'results' && outcome) {
    return (
      <div className="w-full max-w-2xl">
        <VitalsResults
        outcome={outcome}
        failedScans={failedScans}
        isSubmitting={isSubmitting}
        onScanAgain={() => setStage('context')}
        onSubmit={onSubmit}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl">
      <VitalsContextStep value={context} onChange={changeContext} onStart={() => setStage('scan')} />
    </div>
  );
}
