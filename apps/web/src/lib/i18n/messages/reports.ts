import { ASSESSMENT_LABELS, ASSESSMENT_TYPES, type RecentReportItem } from '@aidoctor/shared';

import type { Language } from '../language';
import type { Messages } from '../language-provider';
import { wellnessLabelMessages } from './wellness-labels';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026; two report titles changed in review.
// Claims rules apply: wellness wording only, no diagnosis or condition names.
//
// Reports, report detail and Recommendations screens. Summaries, observation
// values and recommendation text come from the server and are shown as sent;
// report titles are stored in English and shown via localizeReportTitle below.
// Assessment names come from wellnessLabelMessages; priority labels from
// dashboardMessages.feed.priority.

const en = {
  list: {
    title: 'Reports',
    description: 'Every wellness report generated from your completed assessments.',
    filterLabel: 'Filter by assessment',
    allAssessments: 'All assessments',
    loading: 'Loading reports…',
    error: 'Could not load your reports.',
    empty: 'No reports yet. These are generated after your first completed assessment.',
    noMatch: 'No reports match this filter.',
  },
  item: {
    status: {
      READY: 'Ready',
      FAILED: 'Failed',
      GENERATING: 'Generating',
    } as Record<RecentReportItem['status'], string>,
    /** Date only, e.g. on the dashboard widget. */
    formatDate: (iso: string) => new Date(iso).toLocaleDateString(),
    /** Date and time to the minute, e.g. "Jan 1, 2026, 5:14 PM". */
    formatDateTime: (iso: string) =>
      new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }),
  },
  detail: {
    title: 'Report',
    backLabel: 'All Reports',
    loading: 'Loading report…',
    error: 'Could not load this report.',
    notFoundTitle: 'Report not found',
    notFoundDescription: 'This report may have been removed.',
    failed: 'Something went wrong generating this report.',
    generating: 'This report is still being generated.',
    generated: (iso: string) => `Generated ${new Date(iso).toLocaleString()}`,
    downloadPdf: 'Download PDF',
    observations: 'Observations',
  },
  recommendationsCard: {
    title: 'AI Recommendations',
    description: 'Personalized guidance based on your results',
  },
  resultCount: (shown: number, total: number) => `Showing ${shown} of ${total}`,
  recommendations: {
    title: 'Recommendations',
    description: 'All the AI guidance generated from your assessments, highest priority first.',
    assessmentFilterLabel: 'Filter by assessment',
    allAssessments: 'All assessments',
    priorityFilterLabel: 'Filter by priority',
    allPriorities: 'All priorities',
    onlyMyGoals: 'Only guidance for my goals',
    loading: 'Loading recommendations…',
    error: 'Could not load your recommendations.',
    empty: 'Complete an assessment to get personalized AI recommendations.',
    noMatch: 'No recommendations match these filters.',
  },
};

export const reportsMessages: Messages<typeof en> = {
  en,
  hi: {
    list: {
      title: 'रिपोर्ट',
      description: 'आपकी पूरी की गई जाँचों से बनी सारी वेलनेस रिपोर्ट।',
      filterLabel: 'जाँच के हिसाब से छाँटें',
      allAssessments: 'सारी जाँचें',
      loading: 'रिपोर्ट लोड हो रही हैं…',
      error: 'आपकी रिपोर्ट लोड नहीं हो सकीं।',
      empty: 'अभी कोई रिपोर्ट नहीं है। आपकी पहली जाँच पूरी होने के बाद रिपोर्ट बनती हैं।',
      noMatch: 'इस फ़िल्टर से कोई रिपोर्ट नहीं मिली।',
    },
    item: {
      status: {
        READY: 'तैयार',
        FAILED: 'नहीं बन सकी',
        GENERATING: 'बन रही है',
      },
      formatDate: (iso: string) => new Date(iso).toLocaleDateString('hi-IN'),
      formatDateTime: (iso: string) =>
        new Date(iso).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    },
    detail: {
      title: 'रिपोर्ट',
      backLabel: 'सारी रिपोर्ट',
      loading: 'रिपोर्ट लोड हो रही है…',
      error: 'यह रिपोर्ट लोड नहीं हो सकी।',
      notFoundTitle: 'रिपोर्ट नहीं मिली',
      notFoundDescription: 'हो सकता है यह रिपोर्ट हटा दी गई हो।',
      failed: 'यह रिपोर्ट बनाते समय कुछ गड़बड़ हो गई।',
      generating: 'यह रिपोर्ट अभी बन रही है।',
      generated: (iso: string) => `${new Date(iso).toLocaleString('hi-IN')} को बनी`,
      downloadPdf: 'PDF डाउनलोड करें',
      observations: 'क्या देखा गया',
    },
    recommendationsCard: {
      title: 'AI सुझाव',
      description: 'आपके नतीजों के आधार पर आपके लिए सुझाव',
    },
    resultCount: (shown: number, total: number) => `${total} में से ${shown} दिखाए जा रहे हैं`,
    recommendations: {
      title: 'सुझाव',
      description: 'आपकी जाँचों से मिले सारे AI सुझाव, सबसे ज़रूरी सबसे पहले।',
      assessmentFilterLabel: 'जाँच के हिसाब से छाँटें',
      allAssessments: 'सारी जाँचें',
      priorityFilterLabel: 'ज़रूरत के हिसाब से छाँटें',
      allPriorities: 'सारे सुझाव',
      onlyMyGoals: 'सिर्फ़ मेरे लक्ष्यों वाले सुझाव',
      loading: 'सुझाव लोड हो रहे हैं…',
      error: 'आपके सुझाव लोड नहीं हो सके।',
      empty: 'अपने लिए AI सुझाव पाने के लिए एक जाँच पूरी करें।',
      noMatch: 'इन फ़िल्टर से कोई सुझाव नहीं मिला।',
    },
  },
};

/**
 * The weekly Daily Pulse roll-up title prefix, as stored by the API
 * (WEEKLY_ROLLUP_TITLE_PREFIX in apps/api/src/reports/reports.service.ts).
 */
const WEEKLY_ROLLUP_TITLE_PREFIX = 'Daily Pulse — Weekly Summary';
const WEEKLY_ROLLUP_TITLE_PATTERN = new RegExp(`^${WEEKLY_ROLLUP_TITLE_PREFIX} — (\\d{4}-\\d{2}-\\d{2})$`);

/**
 * Hindi report titles that do not read naturally as "<assessment name> रिपोर्ट"
 * (approved by the native-speaker review).
 */
const HINDI_REPORT_TITLE_OVERRIDES: Partial<Record<(typeof ASSESSMENT_TYPES)[number], string>> = {
  HAND_COORDINATION: 'हाथों के तालमेल की रिपोर्ट',
  MENTAL_WELLNESS: 'मन की सेहत के सवालों की रिपोर्ट',
};

/**
 * Report titles are stored in English by the API: `${ASSESSMENT_LABELS[type]} Report`
 * for an assessment, `Daily Pulse — Weekly Summary — YYYY-MM-DD` for the weekly
 * roll-up. This shows those two patterns in the chosen language; any other
 * title, and every title in English, is returned unchanged.
 */
export function localizeReportTitle(title: string, language: Language): string {
  if (language !== 'hi') return title;

  const weekly = WEEKLY_ROLLUP_TITLE_PATTERN.exec(title);
  if (weekly) return `डेली पल्स — साप्ताहिक सारांश — ${weekly[1]}`;

  const hiLabels = wellnessLabelMessages.hi?.assessmentLabels;
  const type = ASSESSMENT_TYPES.find((t) => title === `${ASSESSMENT_LABELS[t]} Report`);
  if (type && hiLabels) return HINDI_REPORT_TITLE_OVERRIDES[type] ?? `${hiLabels[type]} रिपोर्ट`;

  return title;
}
