import { fireEvent, render, screen, within } from '@testing-library/react';
import { axe } from 'jest-axe';
import { VitalsResultSchema, type VitalsResult } from '@aidoctor/shared';

import type { ComputedVitals } from '@/lib/vitals/compute-vitals';
import { useHealthProfile } from '@/lib/health-profile/use-health-profile';
import type { ComputedVitals as Outcome, ScanIssue } from '@/lib/vitals/compute-vitals';
import { useRppgCapture, type RppgCaptureState } from '@/lib/vitals/use-rppg-capture';
import { vitalsMessages } from '@/lib/i18n/messages/vitals';
import { VitalsFlow } from './vitals-flow';

jest.mock('@/lib/vitals/use-rppg-capture', () => ({
  ...jest.requireActual('@/lib/vitals/use-rppg-capture'),
  useRppgCapture: jest.fn(),
}));
jest.mock('@/lib/health-profile/use-health-profile', () => ({ useHealthProfile: jest.fn() }));
jest.mock('@/lib/media/use-media-stream', () => ({
  useMediaStream: () => ({ streamRef: { current: null }, ready: true, error: null, restart: jest.fn() }),
}));

const t = vitalsMessages.en;
const mockCapture = useRppgCapture as jest.Mock;
const mockProfile = useHealthProfile as jest.Mock;
const profileWithAge = (age: number | null) => ({ data: { profile: age === null ? null : { age }, isComplete: true, nextQuestion: null } });

// Synthetic values only.
function outcome(
  vitals: Partial<VitalsResult['vitals']>,
  overall: 'GOOD' | 'FAIR' | 'POOR' = 'GOOD',
  issues: ScanIssue[] = [],
): ComputedVitals {
  const result: VitalsResult = {
    measurement: { durationSec: 60, method: 'rppg-pos', effectiveFps: 29.5 },
    quality: { overall, motion: 'LOW', lighting: 'OK' },
    vitals: {
      heartRateBpm: null,
      respiratoryRateBrpm: null,
      hrvRmssdMs: null,
      relaxationLevel: null,
      bloodPressure: null,
      spo2Pct: null,
      ...vitals,
    },
    context: { recentActivity: false, recentCaffeine: false, ageBand: null },
  };
  return {
    result,
    quality: {
      overall,
      heartRate: true,
      respiratoryRate: true,
      hrv: true,
      unsteadyTiming: false,
      snrDb: 6,
      effectiveFps: 29.5,
      maxGapMs: 40,
      durationSec: 60,
    },
    issues,
  };
}

const GOOD = outcome({
  heartRateBpm: { value: 72, source: 'CAMERA' },
  respiratoryRateBrpm: { value: 15, source: 'CAMERA' },
});
const POOR = outcome({}, 'POOR');
const DARK = outcome({}, 'POOR', ['too_dark', 'moving']);

function captureReturning(
  o: Outcome | null,
  overrides: Partial<RppgCaptureState> = {},
): RppgCaptureState & { start: jest.Mock; cancel: jest.Mock } {
  return {
    status: o ? 'done' : 'scanning',
    progress: o ? 1 : 0.4,
    faceFound: true,
    foreheadCovered: false,
    lightingOk: true,
    lightingIssue: null,
    moving: false,
    live: { heartRateBpm: null, breathingRateBrpm: null },
    ...overrides,
    outcome: o,
    error: null,
    start: jest.fn(),
    cancel: jest.fn(),
  };
}

function renderFlow(onSubmit = jest.fn()) {
  const utils = render(<VitalsFlow isSubmitting={false} onSubmit={onSubmit} />);
  return { ...utils, onSubmit };
}

function startScan() {
  fireEvent.click(screen.getByRole('button', { name: t.context.start }));
}

describe('VitalsFlow', () => {
  const fetchSpy = jest.fn();

  beforeEach(() => {
    mockCapture.mockReturnValue(captureReturning(GOOD));
    mockProfile.mockReturnValue(profileWithAge(null));
    global.fetch = fetchSpy;
  });

  it('prefills the age range from the onboarding profile, still editable, and scans with it', () => {
    mockProfile.mockReturnValue(profileWithAge(34));
    const capture = captureReturning(null);
    mockCapture.mockReturnValue(capture);
    renderFlow();

    expect(screen.getByRole('combobox', { name: t.context.ageBand })).toHaveTextContent(t.context.ageBands['30-39']);
    startScan();
    expect(capture.start).toHaveBeenCalledWith(expect.any(HTMLVideoElement), expect.objectContaining({ ageBand: '30-39' }));
  });

  it('defaults the age range to "Prefer not to say" when the profile has no age', () => {
    renderFlow();
    expect(screen.getByRole('combobox', { name: t.context.ageBand })).toHaveTextContent(t.context.agePreferNot);
  });

  it('shows live readings beside the camera while scanning', () => {
    mockCapture.mockReturnValue(captureReturning(null, { live: { heartRateBpm: 76, breathingRateBrpm: null } }));
    renderFlow();
    startScan();

    const live = screen.getByRole('region', { name: t.scan.liveHeading });
    expect(within(live).getByText(t.results.bpm(76))).toBeInTheDocument();
    expect(within(live).getByText(t.scan.breathingSoon)).toBeInTheDocument();
    expect(within(live).getByText(t.scan.relaxationAtEnd)).toBeInTheDocument();
  });

  it('tells the user live what to fix, such as a dark face', () => {
    mockCapture.mockReturnValue(captureReturning(null, { lightingIssue: 'too_dark' }));
    renderFlow();
    startScan();

    expect(screen.getByRole('status')).toHaveTextContent(t.scan.tooDark);
  });

  it('waits for a steady face before the clock starts', () => {
    mockCapture.mockReturnValue(captureReturning(null, { status: 'positioning', progress: 0 }));
    renderFlow();
    startScan();

    expect(screen.getByRole('status')).toHaveTextContent(t.scan.positioning);
  });

  it('explains why readings are missing after a poor scan', () => {
    mockCapture.mockReturnValue(captureReturning(DARK));
    renderFlow();
    startScan();

    const issues = screen.getByRole('region', { name: t.results.issuesHeading });
    expect(within(issues).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      t.results.issues.too_dark,
      t.results.issues.moving,
    ]);
  });

  it('asks the pre-scan questions first, then scans with the answers as context', () => {
    const capture = captureReturning(null);
    mockCapture.mockReturnValue(capture);
    renderFlow();

    fireEvent.click(within(screen.getByRole('group', { name: t.context.recentActivity })).getByRole('radio', { name: t.context.yes }));
    startScan();

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(capture.start).toHaveBeenCalledWith(expect.any(HTMLVideoElement), expect.objectContaining({ recentActivity: true }));
  });

  it('shows the measures the quality check passed, and "not available" for the rest', () => {
    renderFlow();
    startScan();

    expect(screen.getByText(t.results.bpm(72))).toBeInTheDocument();
    expect(screen.getByText(t.results.brpm(15))).toBeInTheDocument();
    const relaxation = screen.getByRole('listitem', { name: t.results.relaxation });
    expect(within(relaxation).getByText(t.results.notAvailable)).toBeInTheDocument();
  });

  it('offers device entry instead after two scans without a reading', () => {
    mockCapture.mockReturnValue(captureReturning(POOR));
    renderFlow();
    startScan();
    expect(screen.queryByRole('button', { name: t.results.deviceExit })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: t.results.scanAgain }));
    startScan();

    expect(screen.getByRole('button', { name: t.results.deviceExit })).toBeInTheDocument();
  });

  it('lists exactly what would be sent, and sends with AI on accept', () => {
    const { onSubmit } = renderFlow();
    startScan();

    const consent = screen.getByRole('region', { name: t.consent.title });
    const items = within(consent).getAllByRole('listitem').map((li) => li.textContent);
    expect(items).toEqual(expect.arrayContaining([t.consent.fields.heartRate, t.consent.fields.breathingRate, t.consent.fields.quality]));
    expect(items).not.toContain(t.consent.fields.relaxation);
    expect(items).not.toContain(t.consent.fields.bloodPressure);

    fireEvent.click(within(consent).getByRole('button', { name: t.consent.accept }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ vitals: GOOD.result.vitals }), true);
  });

  it('saves without AI on decline, with a schema-valid payload and no network call of its own', () => {
    const { onSubmit } = renderFlow();
    startScan();

    fireEvent.click(screen.getByRole('button', { name: t.consent.decline }));

    const [payload, aiExplanation] = onSubmit.mock.calls[0];
    expect(aiExplanation).toBe(false);
    expect(VitalsResultSchema.safeParse(payload).success).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('adds a device reading to the submitted result, tagged as from the device', () => {
    const { onSubmit } = renderFlow();
    startScan();

    fireEvent.change(screen.getByRole('spinbutton', { name: t.device.systolic }), { target: { value: '128' } });
    fireEvent.change(screen.getByRole('spinbutton', { name: t.device.diastolic }), { target: { value: '82' } });
    fireEvent.click(screen.getByRole('button', { name: t.device.save }));
    fireEvent.click(screen.getByRole('button', { name: t.consent.decline }));

    expect(onSubmit.mock.calls[0][0].vitals.bloodPressure).toEqual({ value: { systolic: 128, diastolic: 82 }, source: 'DEVICE_ENTERED' });
  });

  it('refuses an implausible device reading', () => {
    renderFlow();
    startScan();

    fireEvent.change(screen.getByRole('spinbutton', { name: t.device.systolic }), { target: { value: '70' } });
    fireEvent.change(screen.getByRole('spinbutton', { name: t.device.diastolic }), { target: { value: '95' } });
    fireEvent.click(screen.getByRole('button', { name: t.device.save }));

    expect(screen.getByRole('alert')).toHaveTextContent(t.device.invalid);
  });

  it('shows the seek-care alert straight away for an urgent device reading', () => {
    renderFlow();
    startScan();

    fireEvent.change(screen.getByRole('spinbutton', { name: t.device.spo2 }), { target: { value: '89' } });
    fireEvent.click(screen.getByRole('button', { name: t.device.save }));

    expect(screen.getByRole('alert')).toHaveTextContent(/medical care|doctor|112/i);
  });

  it('has no accessibility violations on the results screen', async () => {
    const { container } = renderFlow();
    startScan();

    expect(await axe(container)).toHaveNoViolations();
  });
});
