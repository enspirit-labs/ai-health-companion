'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/empty-state';
import { ErrorState } from '@/components/error-state';
import { LoadingState } from '@/components/loading-state';
import { PageHeader } from '@/components/page-header';
import { ReportList } from '@/components/reports/report-list';
import { RiskLevelBadge } from '@/components/risk-level-badge';
import { StatCard } from '@/components/dashboard/stat-card';
import { dashboardDimensionHref, isDimensionTileVisible } from '@/lib/dashboard/dimension-links';
import { StreakCard } from '@/components/dashboard/streak-card';
import { RecommendedAssessmentCard } from '@/components/dashboard/recommended-assessment-card';
import { WellnessTrendChart } from '@/components/dashboard/wellness-trend-chart';
import { AssessmentHistoryList } from '@/components/dashboard/assessment-history-list';
import { UpcomingAssessmentsGrid } from '@/components/dashboard/upcoming-assessments-grid';
import { WeeklyActionsCard } from '@/components/weekly-actions-card';
import { RecommendationsFeed } from '@/components/dashboard/recommendations-feed';
import { useCurrentUser } from '@/lib/auth/use-auth';
import { DEFAULT_LANGUAGE } from '@/lib/i18n/language';
import { useLanguage, useMessages } from '@/lib/i18n/language-provider';
import { dashboardMessages } from '@/lib/i18n/messages/dashboard';
import { wellnessLabelMessages } from '@/lib/i18n/messages/wellness-labels';
import { useFeatureFlags } from '@/lib/feature-flags/use-feature-flags';
import {
  useAssessmentHistory,
  useDashboardRecommendations,
  useDashboardStreak,
  useDashboardSummary,
  useDashboardTrends,
  useRecentReports,
  useUpcomingAssessments,
} from '@/lib/dashboard/use-dashboard';

export default function DashboardPage() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const { data: featureFlags } = useFeatureFlags();
  const [showConfetti, setShowConfetti] = useState(false);
  const t = useMessages(dashboardMessages).page;
  const labels = useMessages(wellnessLabelMessages);
  const { language } = useLanguage();

  useEffect(() => {
    if (window.location.search.includes('celebrated=true')) {
      setShowConfetti(true);
      router.replace('/dashboard');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summary = useDashboardSummary();
  const streak = useDashboardStreak(Boolean(featureFlags?.dailyPulse));
  const trends = useDashboardTrends(30);
  const history = useAssessmentHistory();
  const upcoming = useUpcomingAssessments();
  const reports = useRecentReports();
  const recommendations = useDashboardRecommendations();

  useEffect(() => {
    if (user && !user.hasHealthProfile) {
      router.replace('/onboarding/health-profile');
    }
  }, [user, router]);

  return (
    <main id="main-content" className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8">
      <PageHeader
        title={t.welcomeBack(user ? user.fullName.split(' ')[0] : null)}
        description={t.overview}
      />

      <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
        <Card className="justify-center">
          <CardContent className="flex flex-col items-center gap-2 px-6 py-6 text-center">
            <p className="text-sm text-muted-foreground">{t.overallScore}</p>
            {summary.isLoading ? (
              <Skeleton className="h-16 w-24" />
            ) : summary.isError ? (
              <ErrorState
                className="py-2"
                description={t.scoreError}
                onRetry={() => summary.refetch()}
              />
            ) : summary.data?.hasData ? (
              <>
                <p className="text-6xl font-semibold tabular-nums">{Math.round(summary.data.overallScore!)}</p>
                {summary.data.riskLevel ? <RiskLevelBadge riskLevel={summary.data.riskLevel} /> : null}
                <p className="text-xs text-muted-foreground">
                  {t.basedOn(summary.data.includedTypes.length)}
                </p>
              </>
            ) : (
              <>
                <p className="text-6xl font-semibold text-muted-foreground/40">—</p>
                <p className="text-xs text-muted-foreground">{t.noScore}</p>
              </>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {summary.isLoading
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
            : (summary.data?.dimensions ?? [])
                .filter((d) => isDimensionTileVisible(d.key, d.score, featureFlags))
                .map((d) => (
                  <StatCard
                    key={d.key}
                    // English keeps the server's label; other languages look it up by key.
                    label={language === DEFAULT_LANGUAGE ? d.label : labels.dimensionLabels[d.key]}
                    score={d.score}
                    href={dashboardDimensionHref(d.key, d.score, featureFlags)}
                  />
                ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t.trendTitle}</CardTitle>
          <CardDescription>{t.trendDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          {trends.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : trends.isError ? (
            <ErrorState description={t.trendError} onRetry={() => trends.refetch()} />
          ) : (
            <WellnessTrendChart data={trends.data ?? []} />
          )}
        </CardContent>
      </Card>

      <WeeklyActionsCard lapsed={streak.data?.lapsed ?? false} />

      {featureFlags?.dailyPulse ? (
        <div className="grid gap-4 md:grid-cols-2">
          <StreakCard showConfetti={showConfetti} />
          <RecommendedAssessmentCard />
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t.upcomingTitle}</CardTitle>
            <CardDescription>{t.upcomingDescription}</CardDescription>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <Link href="/assessments">{t.viewAll}</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {upcoming.isLoading ? (
              <LoadingState label={t.upcomingLoading} />
            ) : upcoming.isError ? (
              <ErrorState description={t.upcomingError} onRetry={() => upcoming.refetch()} />
            ) : (
              <UpcomingAssessmentsGrid types={upcoming.data ?? []} />
            )}
          </CardContent>
        </Card>

        <Card className="border-primary/30 bg-gradient-to-br from-primary/[0.07] via-card to-card shadow-md shadow-primary/5 ring-1 ring-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Sparkles className="size-3.5" aria-hidden="true" />
              </div>
              {t.recsTitle}
            </CardTitle>
            <CardDescription>{t.recsDescription}</CardDescription>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <Link href="/recommendations">{t.viewAll}</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {recommendations.isLoading ? (
              <LoadingState label={t.recsLoading} />
            ) : recommendations.isError ? (
              <ErrorState description={t.recsError} onRetry={() => recommendations.refetch()} />
            ) : (
              // Already priority-sorted server-side — the top 3 are the most
              // important ones, not an arbitrary slice. A dashboard should
              // surface what matters most at a glance, not archive everything.
              <RecommendationsFeed recommendations={(recommendations.data ?? []).slice(0, 3)} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.historyTitle}</CardTitle>
            <CardDescription>{t.historyDescription}</CardDescription>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <Link href="/assessments/history">{t.viewAll}</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {history.isLoading ? (
              <LoadingState label={t.historyLoading} />
            ) : history.isError ? (
              <ErrorState description={t.historyError} onRetry={() => history.refetch()} />
            ) : (
              <AssessmentHistoryList items={(history.data ?? []).slice(0, 4)} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.reportsTitle}</CardTitle>
            <CardDescription>{t.reportsDescription}</CardDescription>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <Link href="/reports">{t.viewAll}</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {reports.isLoading ? (
              <LoadingState label={t.reportsLoading} />
            ) : reports.isError ? (
              <ErrorState description={t.reportsError} onRetry={() => reports.refetch()} />
            ) : (
              <ReportList
                reports={reports.data ?? []}
                dateStyle="date"
                emptyState={
                  <EmptyState
                    icon={FileText}
                    message={t.reportsEmpty}
                  />
                }
              />
            )}
          </CardContent>
        </Card>
      </div>

    </main>
  );
}
