import { OBSERVATION_LABEL_ALLOWLISTS } from '@aidoctor/shared';

import { humanizeLabel } from '@/lib/utils';

import { localizeObservationLabel, observationLabelMessages } from './observation-labels';

describe('observationLabelMessages', () => {
  it('has a Hindi name for every allowlisted label in every module', () => {
    const hi = observationLabelMessages.hi as Record<string, string>;
    const missing = Object.values(OBSERVATION_LABEL_ALLOWLISTS)
      .flat()
      .filter((label) => !hi[label]);
    expect(missing).toEqual([]);
  });

  it('keeps English identical to the humanized label shown before', () => {
    for (const [label, text] of Object.entries(observationLabelMessages.en)) {
      expect(text).toBe(humanizeLabel(label));
    }
  });
});

describe('localizeObservationLabel', () => {
  it.each([
    ['darkCircles', 'आँखों के नीचे काले घेरे'],
    ['skinTexture', 'त्वचा की बनावट'],
    ['headTilt', 'सिर का झुकाव'],
    ['sleepHoursPerNight', 'रात में नींद के घंटे'],
    ['averageReactionTime', 'औसत रिएक्शन टाइम'],
    ['Overview', 'झलक'],
  ])('shows %s in Hindi', (label, hindi) => {
    expect(localizeObservationLabel(label, 'hi')).toBe(hindi);
  });

  it('falls back to the humanized English label for an unknown label in Hindi', () => {
    expect(localizeObservationLabel('someNewLabel', 'hi')).toBe('Some new label');
    expect(localizeObservationLabel('constructor', 'hi')).toBe('Constructor');
  });

  it('leaves English unchanged', () => {
    expect(localizeObservationLabel('darkCircles', 'en')).toBe('Dark circles');
    expect(localizeObservationLabel('unknown_label', 'en')).toBe('Unknown label');
  });
});
