'use client';

import { Camera, Mic } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingState } from '@/components/loading-state';
import { useCurrentUser } from '@/lib/auth/use-auth';
import { useUpdateConsent } from '@/lib/consent/use-consent';
import { useMessages } from '@/lib/i18n/language-provider';
import { assessmentsMessages } from '@/lib/i18n/messages/assessments';

// Consent wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
// The copy itself is in assessmentsMessages.consentGate.
const ICONS = { CAMERA: Camera, MICROPHONE: Mic } as const;

export function ConsentGate({
  type,
  description: descriptionOverride,
  children,
}: {
  type: 'CAMERA' | 'MICROPHONE';
  /** Overrides the default "photo"/"recording" copy for capture modes that don't
   * match it (e.g. a live pose-tracked test that never uploads anything, or a
   * video capture that uploads extracted frames rather than a single photo). */
  description?: string;
  children: React.ReactNode;
}) {
  const { data: user, isLoading } = useCurrentUser();
  const updateConsent = useUpdateConsent();
  const t = useMessages(assessmentsMessages).consentGate;
  const Icon = ICONS[type];
  const { title, description: defaultDescription, allow } = t.copy[type];
  const description = descriptionOverride ?? defaultDescription;

  if (isLoading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <LoadingState label={t.loading} />
      </div>
    );
  }

  const hasConsent = type === 'CAMERA' ? user.consentCamera : user.consentMicrophone;
  if (hasConsent) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="flex flex-col items-center text-center">
          <Icon aria-hidden="true" className="size-10 text-primary" />
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="flex gap-3">
            <Button
              variant="outline"
              disabled={updateConsent.isPending}
              onClick={() => updateConsent.mutate({ type, granted: false })}
            >
              {t.notNow}
            </Button>
            <Button
              disabled={updateConsent.isPending}
              onClick={() => updateConsent.mutate({ type, granted: true })}
            >
              {allow}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t.skipNote}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
