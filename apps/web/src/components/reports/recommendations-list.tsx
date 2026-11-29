'use client';

import { Lightbulb } from 'lucide-react';
import type { AiRecommendation } from '@aidoctor/shared';

import { Badge } from '@/components/ui/badge';
import { useMessages } from '@/lib/i18n/language-provider';
import { dashboardMessages } from '@/lib/i18n/messages/dashboard';
import { cn } from '@/lib/utils';

export const RECOMMENDATION_PRIORITY_CONFIG: Record<
  'HIGH' | 'MEDIUM' | 'LOW',
  { badgeVariant: 'serious' | 'warning' | 'outline'; border: string; iconWrap: string }
> = {
  HIGH: {
    badgeVariant: 'serious',
    border: 'border-l-status-serious bg-status-serious/[0.05]',
    iconWrap: 'bg-status-serious/15 text-status-serious',
  },
  MEDIUM: {
    badgeVariant: 'warning',
    border: 'border-l-status-warning bg-status-warning/[0.05]',
    iconWrap: 'bg-status-warning/15 text-[#8a6200] dark:text-status-warning',
  },
  LOW: {
    badgeVariant: 'outline',
    border: 'border-l-border',
    iconWrap: 'bg-muted text-muted-foreground',
  },
};

export function RecommendationsList({ recommendations }: { recommendations: AiRecommendation[] }) {
  // Priority labels are shared with the dashboard feed.
  const priorityLabels = useMessages(dashboardMessages).feed.priority;
  if (recommendations.length === 0) return null;

  return (
    <ul className="space-y-3">
      {recommendations.map((rec, i) => {
        const config = RECOMMENDATION_PRIORITY_CONFIG[rec.priority];
        return (
          <li key={i} className={cn('flex gap-3 rounded-lg border border-l-[3px] p-4', config.border)}>
            <div className={cn('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full', config.iconWrap)}>
              <Lightbulb className="size-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold">{rec.title}</p>
                <Badge variant={config.badgeVariant}>{priorityLabels[rec.priority]}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{rec.detail}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
