'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Database, Download, Trash2 } from 'lucide-react';
import { DELETE_ACCOUNT_CONFIRMATION } from '@aidoctor/shared';

import { Alert } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingState } from '@/components/loading-state';
import { PageHeader } from '@/components/page-header';
import { useCurrentUser } from '@/lib/auth/use-auth';
import { useDeleteAccount, useExportData } from '@/lib/data-rights/use-data-rights';
import { useMessages } from '@/lib/i18n/language-provider';
import { settingsMessages } from '@/lib/i18n/messages/settings';

// Wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.

export default function YourDataPage() {
  const messages = useMessages(settingsMessages);
  const t = messages.data;
  const shared = messages.shared;
  const { data: user, isLoading } = useCurrentUser();

  return (
    <main id="main-content" className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-6">
      <PageHeader
        title={t.title}
        icon={Database}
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
        <>
          <ExportDataSection />
          <DeleteDataSection />
        </>
      )}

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

// Wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
function ExportDataSection() {
  const t = useMessages(settingsMessages).data;
  const exportData = useExportData();

  return (
    <section aria-labelledby="export-data-heading" className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 id="export-data-heading" className="text-base font-semibold">
        {t.exportHeading}
      </h2>
      <p className="text-sm text-muted-foreground">{t.exportDescription}</p>
      <Button
        type="button"
        variant="outline"
        className="self-start"
        disabled={exportData.isPending}
        onClick={() => exportData.mutate()}
      >
        <Download aria-hidden="true" />
        {exportData.isPending ? t.exportPreparing : t.exportButton}
      </Button>
      {exportData.isError ? (
        <Alert variant="error">{t.exportError}</Alert>
      ) : null}
    </section>
  );
}

// Wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
function DeleteDataSection() {
  const t = useMessages(settingsMessages).data;
  const deleteAccount = useDeleteAccount();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [password, setPassword] = useState('');

  const confirmed = confirmation === DELETE_ACCOUNT_CONFIRMATION;

  function handleOpenChange(next: boolean) {
    // Don't let the dialog be dismissed mid-request.
    if (deleteAccount.isPending) return;
    setOpen(next);
    if (!next) {
      setConfirmation('');
      setPassword('');
      deleteAccount.reset();
    }
  }

  return (
    <section aria-labelledby="delete-data-heading" className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 id="delete-data-heading" className="text-base font-semibold">
        {t.deleteHeading}
      </h2>
      <p className="text-sm text-muted-foreground">{t.deleteDescription}</p>

      <AlertDialog open={open} onOpenChange={handleOpenChange}>
        <AlertDialogTrigger asChild>
          <Button type="button" variant="destructive" className="self-start">
            <Trash2 aria-hidden="true" />
            {t.deleteButton}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.dialogTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.dialogDescription(DELETE_ACCOUNT_CONFIRMATION)}</AlertDialogDescription>
          </AlertDialogHeader>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="delete-confirmation">{t.confirmationLabel(DELETE_ACCOUNT_CONFIRMATION)}</Label>
              <Input
                id="delete-confirmation"
                autoComplete="off"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="delete-password">{t.passwordLabel}</Label>
              <Input
                id="delete-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {deleteAccount.isError ? <Alert variant="error">{deleteAccount.error.message}</Alert> : null}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteAccount.isPending}>{t.cancel}</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={!confirmed || deleteAccount.isPending}
              onClick={() =>
                deleteAccount.mutate({
                  confirmation: DELETE_ACCOUNT_CONFIRMATION,
                  ...(password ? { password } : {}),
                })
              }
            >
              {deleteAccount.isPending ? t.deleting : t.confirmDelete}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
