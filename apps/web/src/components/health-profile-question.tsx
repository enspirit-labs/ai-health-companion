'use client';

import { useState } from 'react';
import type { HealthProfileQuestionKey, HealthProfileUpdateInput } from '@aidoctor/shared';
import { BLOOD_GROUPS, DIET_TYPES, EXERCISE_LEVELS, GENDERS } from '@aidoctor/shared';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { HealthProfileRecord } from '@/lib/health-profile/use-health-profile';
import { useMessages } from '@/lib/i18n/language-provider';
import { onboardingMessages } from '@/lib/i18n/messages/onboarding';
import { questionnaireMessages } from '@/lib/i18n/messages/questionnaire';
import { cn } from '@/lib/utils';

interface Props {
  questionKey: HealthProfileQuestionKey;
  /** Existing profile, if any — supplies the prefill when Back revisits an already-answered question. */
  profile: HealthProfileRecord | null;
  isSubmitting: boolean;
  onSubmit: (patch: HealthProfileUpdateInput) => void;
}

function NumberQuestion({
  field,
  unit,
  min,
  max,
  step,
  initialValue,
  isSubmitting,
  onSubmit,
}: {
  field: 'age' | 'heightCm' | 'weightKg' | 'sleepHours';
  unit: string;
  min: number;
  max: number;
  step?: number;
  initialValue: number | null;
  isSubmitting: boolean;
  onSubmit: (patch: HealthProfileUpdateInput) => void;
}) {
  const q = useMessages(questionnaireMessages);
  const [value, setValue] = useState(initialValue !== null ? String(initialValue) : '');
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const num = Number(value);
        if (Number.isFinite(num)) onSubmit({ [field]: num } as HealthProfileUpdateInput);
      }}
    >
      <Input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step ?? 1}
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={unit}
        className="h-12 max-w-40 text-lg"
      />
      <Button size="lg" type="submit" disabled={!value || isSubmitting}>
        {q.continue}
      </Button>
    </form>
  );
}

function ChoiceQuestion({
  field,
  options,
  labels,
  initialValue,
  isSubmitting,
  onSubmit,
}: {
  field: 'gender' | 'bloodGroup' | 'exerciseLevel' | 'dietType';
  options: readonly string[];
  labels: Record<string, string>;
  initialValue: string | null;
  isSubmitting: boolean;
  onSubmit: (patch: HealthProfileUpdateInput) => void;
}) {
  const q = useMessages(questionnaireMessages);
  const [value, setValue] = useState<string>(initialValue ?? '');
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (value) onSubmit({ [field]: value } as HealthProfileUpdateInput);
      }}
    >
      <div className="flex flex-col gap-2">
        {options.map((option) => {
          const isActive = value === option;
          return (
            <button
              key={option}
              type="button"
              disabled={isSubmitting}
              onClick={() => setValue(option)}
              className={cn(
                'cursor-pointer rounded-lg border px-4 py-3 text-left text-base transition-colors disabled:cursor-not-allowed',
                isActive ? 'border-primary bg-primary/10 text-primary' : 'hover:bg-accent',
              )}
            >
              {labels[option] ?? option}
            </button>
          );
        })}
      </div>
      <Button size="lg" type="submit" className="w-fit" disabled={!value || isSubmitting}>
        {q.continue}
      </Button>
    </form>
  );
}

function BooleanQuestion({
  field,
  initialValue,
  isSubmitting,
  onSubmit,
}: {
  field: 'smoking' | 'alcohol';
  initialValue: boolean | null;
  isSubmitting: boolean;
  onSubmit: (patch: HealthProfileUpdateInput) => void;
}) {
  const q = useMessages(questionnaireMessages);
  return (
    <div className="flex gap-3">
      <Button
        size="lg"
        type="button"
        variant={initialValue === true ? 'default' : 'outline'}
        disabled={isSubmitting}
        onClick={() => onSubmit({ [field]: true } as HealthProfileUpdateInput)}
      >
        {q.yes}
      </Button>
      <Button
        size="lg"
        type="button"
        variant={initialValue === false ? 'default' : 'outline'}
        disabled={isSubmitting}
        onClick={() => onSubmit({ [field]: false } as HealthProfileUpdateInput)}
      >
        {q.no}
      </Button>
    </div>
  );
}

function TagListQuestion({
  field,
  initialValue,
  isSubmitting,
  onSubmit,
}: {
  field: 'existingConditions' | 'medications' | 'allergies';
  initialValue: string[];
  isSubmitting: boolean;
  onSubmit: (patch: HealthProfileUpdateInput) => void;
}) {
  const q = useMessages(questionnaireMessages);
  const m = useMessages(onboardingMessages);
  const [value, setValue] = useState(initialValue.join(', '));
  const submit = (raw: string) => {
    const items = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onSubmit({ [field]: items } as HealthProfileUpdateInput);
  };
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit(value);
      }}
    >
      <Input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={m.placeholders.list}
        className="h-12 max-w-80 text-lg"
      />
      <Button size="lg" type="submit" disabled={isSubmitting}>
        {q.continue}
      </Button>
      <Button size="lg" type="button" variant="ghost" disabled={isSubmitting} onClick={() => submit('')}>
        {m.skip}
      </Button>
    </form>
  );
}

function EmergencyContactQuestion({
  initialValue,
  isSubmitting,
  onSubmit,
}: {
  initialValue: { name: string; relationship: string; phone: string };
  isSubmitting: boolean;
  onSubmit: (patch: HealthProfileUpdateInput) => void;
}) {
  const m = useMessages(onboardingMessages);
  const [name, setName] = useState(initialValue.name);
  const [relationship, setRelationship] = useState(initialValue.relationship);
  const [phone, setPhone] = useState(initialValue.phone);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (name && relationship && phone) {
          onSubmit({ emergencyContact: { name, relationship, phone } });
        }
      }}
    >
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={m.placeholders.name} className="h-12 text-lg" />
      <Input
        value={relationship}
        onChange={(e) => setRelationship(e.target.value)}
        placeholder={m.placeholders.relationship}
        className="h-12 text-lg"
      />
      <Input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder={m.placeholders.phone}
        type="tel"
        className="h-12 text-lg"
      />
      <Button size="lg" type="submit" className="w-fit" disabled={!name || !relationship || !phone || isSubmitting}>
        {m.finish}
      </Button>
    </form>
  );
}

export function HealthProfileQuestion({ questionKey, profile, isSubmitting, onSubmit }: Props) {
  const m = useMessages(onboardingMessages);
  switch (questionKey) {
    case 'age':
      return (
        <NumberQuestion
          field="age"
          unit={m.placeholders.age}
          min={18}
          max={120}
          initialValue={profile?.age ?? null}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'heightCm':
      return (
        <NumberQuestion
          field="heightCm"
          unit={m.placeholders.cm}
          min={30}
          max={272}
          initialValue={profile?.heightCm ?? null}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'weightKg':
      return (
        <NumberQuestion
          field="weightKg"
          unit={m.placeholders.kg}
          min={2}
          max={400}
          initialValue={profile?.weightKg ?? null}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'sleepHours':
      return (
        <NumberQuestion
          field="sleepHours"
          unit={m.placeholders.hours}
          min={0}
          max={24}
          step={0.5}
          initialValue={profile?.sleepHours ?? null}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'gender':
      return (
        <ChoiceQuestion
          field="gender"
          options={GENDERS}
          labels={m.genders}
          initialValue={profile?.gender ?? null}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'bloodGroup':
      return (
        <ChoiceQuestion
          field="bloodGroup"
          options={BLOOD_GROUPS}
          labels={m.bloodGroups}
          initialValue={profile?.bloodGroup ?? null}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'exerciseLevel':
      return (
        <ChoiceQuestion
          field="exerciseLevel"
          options={EXERCISE_LEVELS}
          labels={m.exerciseLevels}
          initialValue={profile?.exerciseLevel ?? null}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'dietType':
      return (
        <ChoiceQuestion
          field="dietType"
          options={DIET_TYPES}
          labels={m.dietTypes}
          initialValue={profile?.dietType ?? null}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'smoking':
      return (
        <BooleanQuestion
          field="smoking"
          initialValue={profile?.smoking ?? null}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'alcohol':
      return (
        <BooleanQuestion
          field="alcohol"
          initialValue={profile?.alcohol ?? null}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'existingConditions':
      return (
        <TagListQuestion
          field="existingConditions"
          initialValue={profile?.existingConditions ?? []}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'medications':
      return (
        <TagListQuestion
          field="medications"
          initialValue={profile?.medications ?? []}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'allergies':
      return (
        <TagListQuestion
          field="allergies"
          initialValue={profile?.allergies ?? []}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    case 'emergencyContact':
      return (
        <EmergencyContactQuestion
          initialValue={{
            name: profile?.emergencyContactName ?? '',
            relationship: profile?.emergencyContactRelationship ?? '',
            phone: profile?.emergencyContactPhone ?? '',
          }}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
        />
      );
    default:
      return null;
  }
}
