'use client';

import { useId } from 'react';
import { VITALS_AGE_BANDS, type VitalsAgeBand, type VitalsResult } from '@aidoctor/shared';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMessages } from '@/lib/i18n/language-provider';
import { vitalsMessages } from '@/lib/i18n/messages/vitals';

type Context = VitalsResult['context'];

/** Radix Select items can't have an empty value, so "Prefer not to say" uses this one. */
const NO_AGE_BAND = 'none';

/** Two quick questions before the scan: recent activity and caffeine both change resting readings. */
export function VitalsContextStep({
  value,
  onChange,
  onStart,
}: {
  value: Context;
  onChange: (next: Context) => void;
  onStart: () => void;
}) {
  const t = useMessages(vitalsMessages).context;
  const ageId = useId();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.title}</CardTitle>
        <CardDescription>{t.intro}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <YesNo
          legend={t.recentActivity}
          value={value.recentActivity}
          onChange={(recentActivity) => onChange({ ...value, recentActivity })}
          yes={t.yes}
          no={t.no}
        />
        <YesNo
          legend={t.recentCaffeine}
          value={value.recentCaffeine}
          onChange={(recentCaffeine) => onChange({ ...value, recentCaffeine })}
          yes={t.yes}
          no={t.no}
        />
        <div className="flex flex-col gap-2">
          <Label htmlFor={ageId}>{t.ageBand}</Label>
          <Select
            value={value.ageBand ?? NO_AGE_BAND}
            onValueChange={(next) =>
              onChange({ ...value, ageBand: next === NO_AGE_BAND ? null : (next as VitalsAgeBand) })
            }
          >
            <SelectTrigger id={ageId}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_AGE_BAND}>{t.agePreferNot}</SelectItem>
              {VITALS_AGE_BANDS.map((band) => (
                <SelectItem key={band} value={band}>
                  {t.ageBands[band]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={onStart}>{t.start}</Button>
      </CardContent>
    </Card>
  );
}

function YesNo({
  legend,
  value,
  onChange,
  yes,
  no,
}: {
  legend: string;
  value: boolean;
  onChange: (value: boolean) => void;
  yes: string;
  no: string;
}) {
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      <div className="flex gap-4">
        {[
          { label: yes, checked: value, next: true },
          { label: no, checked: !value, next: false },
        ].map((option) => (
          <label key={option.label} className="flex items-center gap-2 text-sm">
            <input type="radio" name={name} checked={option.checked} onChange={() => onChange(option.next)} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
