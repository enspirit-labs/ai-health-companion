import { localizeReportTitle } from './reports';

describe('localizeReportTitle', () => {
  it.each([
    ['Face Assessment Report', 'चेहरे की जाँच रिपोर्ट'],
    ['Memory Test Report', 'याददाश्त टेस्ट रिपोर्ट'],
    ['Mental Wellness Questionnaire Report', 'मन की सेहत के सवालों की रिपोर्ट'],
    ['Hand Coordination Report', 'हाथों के तालमेल की रिपोर्ट'],
  ])('shows the assessment report title %s in Hindi', (title, hindi) => {
    expect(localizeReportTitle(title, 'hi')).toBe(hindi);
  });

  it('shows the weekly roll-up title in Hindi with its date', () => {
    expect(localizeReportTitle('Daily Pulse — Weekly Summary — 2026-11-27', 'hi')).toBe(
      'डेली पल्स — साप्ताहिक सारांश — 2026-11-27',
    );
  });

  it('returns any other title unchanged', () => {
    expect(localizeReportTitle('A custom report', 'hi')).toBe('A custom report');
    expect(localizeReportTitle('Face Assessment Report (old)', 'hi')).toBe('Face Assessment Report (old)');
  });

  it('leaves English titles unchanged', () => {
    expect(localizeReportTitle('Face Assessment Report', 'en')).toBe('Face Assessment Report');
    expect(localizeReportTitle('Daily Pulse — Weekly Summary — 2026-11-27', 'en')).toBe(
      'Daily Pulse — Weekly Summary — 2026-11-27',
    );
  });
});
