import { z } from 'zod';
import { SIGNAL_QUALITY_LEVELS } from './vitals-signal-quality';
import { VITALS_AGE_BANDS } from './vitals-relaxation';

/** Where a value came from: measured by the camera, or typed in from the user's own device. */
export const VITAL_SOURCES = ['CAMERA', 'DEVICE_ENTERED'] as const;
export type VitalSource = (typeof VITAL_SOURCES)[number];

const camera = <T extends z.ZodTypeAny>(value: T) => z.object({ value, source: z.literal('CAMERA') }).strict();
const device = <T extends z.ZodTypeAny>(value: T) => z.object({ value, source: z.literal('DEVICE_ENTERED') }).strict();

export const BloodPressureSchema = z
  .object({
    systolic: z.number().int().min(60).max(260),
    diastolic: z.number().int().min(30).max(160),
  })
  .strict()
  .refine((bp) => bp.systolic > bp.diastolic, { message: 'Systolic must be higher than diastolic.' });
export type BloodPressure = z.infer<typeof BloodPressureSchema>;

/**
 * Everything a Vitals Scan sends to the server: derived numbers
 * only. Every object is strict, so a waveform, beat-by-beat intervals, an
 * identifier, skin tone or an experimental camera BP/SpO₂ estimate is
 * rejected rather than silently stored or forwarded to the AI. Measures the
 * quality check withheld are null.
 */
export const VitalsResultSchema = z
  .object({
    measurement: z
      .object({
        durationSec: z.number().min(0).max(300),
        method: z.literal('rppg-pos'),
        effectiveFps: z.number().min(0).max(120),
      })
      .strict(),
    quality: z
      .object({
        overall: z.enum(SIGNAL_QUALITY_LEVELS),
        motion: z.enum(['LOW', 'MEDIUM', 'HIGH']),
        lighting: z.enum(['OK', 'POOR']),
      })
      .strict(),
    vitals: z
      .object({
        heartRateBpm: camera(z.number().min(30).max(220)).nullable(),
        respiratoryRateBrpm: camera(z.number().min(4).max(40)).nullable(),
        hrvRmssdMs: camera(z.number().min(1).max(300)).nullable(),
        relaxationLevel: camera(z.number().int().min(1).max(5)).nullable(),
        bloodPressure: device(BloodPressureSchema).nullable(),
        spo2Pct: device(z.number().int().min(50).max(100)).nullable(),
      })
      .strict(),
    context: z
      .object({
        recentActivity: z.boolean(),
        recentCaffeine: z.boolean(),
        ageBand: z.enum(VITALS_AGE_BANDS).nullable(),
      })
      .strict(),
  })
  .strict();
export type VitalsResult = z.infer<typeof VitalsResultSchema>;

/** The `QuestionnaireAnswer.questionKey` a Vitals Scan result is stored under. */
export const VITALS_RESULT_KEY = 'vitals';
