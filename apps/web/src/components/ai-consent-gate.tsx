'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingState } from '@/components/loading-state';
import { useCurrentUser } from '@/lib/auth/use-auth';
import { useUpdateConsent } from '@/lib/consent/use-consent';
import { useMessages } from '@/lib/i18n/language-provider';
import { assessmentsMessages } from '@/lib/i18n/messages/assessments';

/**
 * Blocks its children until the user has agreed to send their data to the AI
 * provider. The server enforces this too; this is the friendly
 * front door to that rule.
 *
 * Consent wording (assessmentsMessages.aiConsentGate): reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
 */
export function AiConsentGate({
  children,
  onGranted,
  onDismiss,
  dismissHref = '/dashboard',
}: {
  children: React.ReactNode;
  /** Called after the user allows AI analysis (e.g. to resume the action that was blocked). */
  onGranted?: () => void;
  /** "Not now" handler; when omitted, "Not now" links to `dismissHref`. */
  onDismiss?: () => void;
  dismissHref?: string;
}) {
  const t = useMessages(assessmentsMessages).aiConsentGate;
  const { data: user, isLoading } = useCurrentUser();
  const updateConsent = useUpdateConsent();

  if (isLoading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <LoadingState label={t.loading} />
      </div>
    );
  }

  if (user.consentAiProcessing) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-6">
      <Card className="w-full max-w-lg">
        <CardHeader className="flex flex-col items-center text-center">
          <Sparkles aria-hidden="true" className="size-10 text-primary" />
          <CardTitle>{t.title}</CardTitle>
          <CardDescription>
            {t.bodyBefore}
            <Link href="/settings/privacy" className="text-primary underline underline-offset-4">
              {t.settingsLink}
            </Link>
            {t.bodyBetween}
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline underline-offset-4"
            >
              {t.policyLink}
            </Link>
            {t.bodyAfter}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {updateConsent.isError ? (
            <Alert variant="error">{t.saveError}</Alert>
          ) : null}
          <div className="flex gap-3">
            {onDismiss ? (
              <Button variant="outline" onClick={onDismiss} disabled={updateConsent.isPending}>
                {t.notNow}
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link href={dismissHref}>{t.notNow}</Link>
              </Button>
            )}
            <Button
              disabled={updateConsent.isPending}
              onClick={() =>
                updateConsent.mutate({ type: 'DATA_PROCESSING', granted: true }, { onSuccess: () => onGranted?.() })
              }
            >
              {t.allow}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t.note}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
