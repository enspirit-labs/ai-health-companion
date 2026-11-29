'use client';

import Link from 'next/link';
import { Camera, Mic, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';
import type { ConsentType } from '@aidoctor/shared';

import { Alert } from '@/components/ui/alert';
import { LoadingState } from '@/components/loading-state';
import { PageHeader } from '@/components/page-header';
import { useCurrentUser } from '@/lib/auth/use-auth';
import { useUpdateConsent } from '@/lib/consent/use-consent';
import { useMessages } from '@/lib/i18n/language-provider';
import { settingsMessages } from '@/lib/i18n/messages/settings';
import { cn } from '@/lib/utils';

// Consent wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
// Labels and descriptions live in settingsMessages.privacy.toggles.
const TOGGLES: {
  type: Extract<ConsentType, 'CAMERA' | 'MICROPHONE' | 'DATA_PROCESSING'>;
  icon: LucideIcon;
  field: 'consentCamera' | 'consentMicrophone' | 'consentAiProcessing';
}[] = [
  { type: 'CAMERA', icon: Camera, field: 'consentCamera' },
  { type: 'MICROPHONE', icon: Mic, field: 'consentMicrophone' },
  { type: 'DATA_PROCESSING', icon: Sparkles, field: 'consentAiProcessing' },
];

export default function PrivacySettingsPage() {
  const messages = useMessages(settingsMessages);
  const t = messages.privacy;
  const shared = messages.shared;
  const { data: user, isLoading } = useCurrentUser();
  const updateConsent = useUpdateConsent();

  return (
    <main id="main-content" className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-6">
      <PageHeader
        title={t.title}
        icon={ShieldCheck}
        backHref="/dashboard"
        description={t.description}
      />

      {isLoading ? (
        <LoadingState label={shared.loading} />
      ) : !user ? (
        <p className="text-sm text-muted-foreground">
          <Link href="/login" className="text-primary underline underline-offset-4">
            {shared.signIn}
          </Link>
          {t.signInAfter}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {TOGGLES.map(({ type, icon: Icon, field }) => {
            const { label, description } = t.toggles[type];
            const checked = user[field];
            const labelId = `consent-${type}-label`;
            return (
              <li key={type} className="flex items-start gap-3 rounded-xl border bg-card p-4">
                <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p id={labelId} className="text-sm font-medium">
                    {label}
                  </p>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-labelledby={labelId}
                  disabled={updateConsent.isPending}
                  onClick={() => updateConsent.mutate({ type, granted: !checked })}
                  className={cn(
                    'relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50',
                    checked ? 'border-primary bg-primary' : 'border-input bg-muted',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'inline-block size-4 rounded-full bg-background shadow transition-transform',
                      checked ? 'translate-x-6' : 'translate-x-1',
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {updateConsent.isError ? (
        <Alert variant="error">{t.saveError}</Alert>
      ) : null}

      <p className="text-xs text-muted-foreground">
        {shared.privacyPolicyBefore}
        <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
          {shared.privacyPolicyLink}
        </Link>
        {shared.privacyPolicyAfter}
      </p>
    </main>
  );
}
