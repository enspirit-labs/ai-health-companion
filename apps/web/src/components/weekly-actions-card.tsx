'use client';

import Link from 'next/link';
import { CalendarCheck } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState } from '@/components/error-state';
import { LoadingState } from '@/components/loading-state';
import { useToggleWeeklyAction, useWeeklyActions } from '@/lib/goals/use-weekly-actions';
import { useMessages } from '@/lib/i18n/language-provider';
import { dashboardMessages } from '@/lib/i18n/messages/dashboard';

/**
 * This week's small actions for the user's chosen goals. `lapsed` is the
 * welcome-back signal: when true the card shows the lighter set.
 * Wording needs clinician review.
 */
export function WeeklyActionsCard({ lapsed = false }: { lapsed?: boolean }) {
  const t = useMessages(dashboardMessages).weekly;
  const week = useWeeklyActions(lapsed);
  const toggle = useToggleWeeklyAction();
  const actions = week.data?.actions ?? [];
  const doneCount = actions.filter((a) => a.completed).length;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <CalendarCheck className="size-5" aria-hidden="true" />
        </div>
        <div className="space-y-0.5">
          <CardTitle className="text-base">{t.title}</CardTitle>
          <CardDescription>
            {week.data?.lighter ? t.lighterDescription : t.description}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {week.isLoading ? (
          <LoadingState label={t.loading} />
        ) : week.isError ? (
          <ErrorState description={t.error} onRetry={() => week.refetch()} />
        ) : actions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t.pickGoalBefore}
            <Link href="/settings/goals" className="text-primary underline underline-offset-4">
              {t.pickGoalLink}
            </Link>
            {t.pickGoalAfter}
          </p>
        ) : (
          <>
            <ul className="space-y-2" aria-label={t.listLabel}>
              {actions.map((action) => (
                <li key={action.id}>
                  <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={action.completed}
                      disabled={toggle.isPending}
                      onChange={(e) => toggle.mutate({ actionId: action.id, completed: e.target.checked })}
                      className="mt-0.5 size-4"
                    />
                    <span>
                      <span className="font-medium">{action.title}</span>
                      <span className="block text-muted-foreground">{action.detail}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              {t.doneCount(doneCount, actions.length)}
            </p>
            {toggle.isError ? (
              <p role="alert" className="mt-2 text-xs text-destructive">
                {t.saveError}
              </p>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}
