'use client';

import { forwardRef, useId, useState, type FormEvent } from 'react';
import { BloodPressureSchema, type BloodPressure } from '@aidoctor/shared';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useMessages } from '@/lib/i18n/language-provider';
import { vitalsMessages } from '@/lib/i18n/messages/vitals';

export interface DeviceReadings {
  bloodPressure: BloodPressure | null;
  spo2Pct: number | null;
}

/**
 * Optional readings from the user's own BP cuff or pulse oximeter. These are
 * the only BP and SpO₂ values the app uses: no camera estimate stands in for
 * them.
 */
export const VitalsDeviceForm = forwardRef<HTMLInputElement, { onSave: (readings: DeviceReadings) => void }>(
  function VitalsDeviceForm({ onSave }, firstInputRef) {
    const t = useMessages(vitalsMessages).device;
    const ids = { systolic: useId(), diastolic: useId(), spo2: useId(), title: useId() };
    const [systolic, setSystolic] = useState('');
    const [diastolic, setDiastolic] = useState('');
    const [spo2, setSpo2] = useState('');
    const [invalid, setInvalid] = useState(false);

    function save(event: FormEvent) {
      event.preventDefault();
      const readings = parse(systolic, diastolic, spo2);
      setInvalid(readings === null);
      if (readings) onSave(readings);
    }

    return (
      <form aria-labelledby={ids.title} className="flex flex-col gap-3 rounded-xl border p-4" onSubmit={save} noValidate>
        <h3 id={ids.title} className="font-medium">
          {t.title}
        </h3>
        <p className="text-sm text-muted-foreground">{t.intro}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field id={ids.systolic} label={t.systolic} value={systolic} onChange={setSystolic} ref={firstInputRef} />
          <Field id={ids.diastolic} label={t.diastolic} value={diastolic} onChange={setDiastolic} />
          <Field id={ids.spo2} label={t.spo2} value={spo2} onChange={setSpo2} />
        </div>
        {invalid ? (
          <p role="alert" className="text-sm text-destructive">
            {t.invalid}
          </p>
        ) : null}
        <Button type="submit" variant="outline" className="self-start">
          {t.save}
        </Button>
      </form>
    );
  },
);

const Field = forwardRef<HTMLInputElement, { id: string; label: string; value: string; onChange: (v: string) => void }>(
  function Field({ id, label, value, onChange }, ref) {
    return (
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id}>{label}</Label>
        <Input ref={ref} id={id} type="number" inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  },
);

/** Null when anything filled in is implausible; empty fields mean "no reading". */
function parse(systolic: string, diastolic: string, spo2: string): DeviceReadings | null {
  let bloodPressure: BloodPressure | null = null;
  if (systolic || diastolic) {
    const bp = BloodPressureSchema.safeParse({ systolic: Number(systolic), diastolic: Number(diastolic) });
    if (!bp.success) return null;
    bloodPressure = bp.data;
  }
  let spo2Pct: number | null = null;
  if (spo2) {
    const value = Number(spo2);
    if (!Number.isInteger(value) || value < 50 || value > 100) return null;
    spo2Pct = value;
  }
  return { bloodPressure, spo2Pct };
}
