'use client';

import { useMessages } from '@/lib/i18n/language-provider';
import { reportsMessages } from '@/lib/i18n/messages/reports';

/**
 * "Showing X of Y" line for a filtered list — lets a user tell a short
 * filtered list apart from an over-filtered (empty-looking) one. Renders
 * nothing once `shown` equals `total` (no active filter reducing the list).
 * Shared by the Reports and Recommendations pages (Important).
 */
export function ResultCount({ shown, total }: { shown: number; total: number }) {
  const m = useMessages(reportsMessages);
  if (shown === total) return null;
  return (
    <p className="text-sm text-muted-foreground">
      {m.resultCount(shown, total)}
    </p>
  );
}
