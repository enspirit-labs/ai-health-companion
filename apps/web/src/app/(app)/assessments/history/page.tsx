'use client';

import { Card, CardContent } from '@/components/ui/card';
import { AssessmentHistoryList } from '@/components/dashboard/assessment-history-list';
import { ErrorState } from '@/components/error-state';
import { LoadingState } from '@/components/loading-state';
import { PageHeader } from '@/components/page-header';
import { useAssessmentHistory } from '@/lib/dashboard/use-dashboard';
import { useMessages } from '@/lib/i18n/language-provider';
import { assessmentsMessages } from '@/lib/i18n/messages/assessments';

export default function AssessmentHistoryPage() {
  const t = useMessages(assessmentsMessages).history;
  const history = useAssessmentHistory();

  return (
    <main id="main-content" className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-10">
      <PageHeader title={t.title} />

      <Card>
        <CardContent className="py-4">
          {history.isLoading ? (
            <LoadingState label={t.loading} />
          ) : history.isError ? (
            <ErrorState description={t.error} onRetry={() => history.refetch()} />
          ) : (
            <AssessmentHistoryList items={history.data ?? []} />
          )}
        </CardContent>
      </Card>

    </main>
  );
}
