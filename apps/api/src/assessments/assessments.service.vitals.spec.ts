import { BadRequestException, ForbiddenException, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { VitalsResult } from '@aidoctor/shared';

import { PrismaService } from '../prisma/prisma.service';
import { AI_PROVIDER } from '../ai/ai-provider.interface';
import { STORAGE_PROVIDER } from '../storage/storage-provider.interface';
import { TRANSCRIPTION_PROVIDER } from '../transcription/transcription-provider.interface';
import { ReportsService } from '../reports/reports.service';
import { FeatureFlagsService } from '../feature-flags/feature-flags.service';
import { ConsentService } from '../consent/consent.service';
import { AssessmentsService } from './assessments.service';
import { VITALS_AI_EXPLANATION_KEY } from './vitals-summary';

// Synthetic values only.
const VITALS: VitalsResult = {
  measurement: { durationSec: 60, method: 'rppg-pos', effectiveFps: 29.6 },
  quality: { overall: 'GOOD', motion: 'LOW', lighting: 'OK' },
  vitals: {
    heartRateBpm: { value: 72, source: 'CAMERA' },
    respiratoryRateBrpm: { value: 15, source: 'CAMERA' },
    hrvRmssdMs: { value: 41, source: 'CAMERA' },
    relaxationLevel: { value: 3, source: 'CAMERA' },
    bloodPressure: { value: { systolic: 122, diastolic: 78 }, source: 'DEVICE_ENTERED' },
    spo2Pct: { value: 97, source: 'DEVICE_ENTERED' },
  },
  context: { recentActivity: false, recentCaffeine: false, ageBand: '30-39' },
};

const URGENT_VITALS: VitalsResult = {
  ...VITALS,
  vitals: { ...VITALS.vitals, spo2Pct: { value: 89, source: 'DEVICE_ENTERED' } },
};

const ALLOWED_AI_INPUT_KEYS = [
  'assessment',
  'measuredBy',
  'signalQuality',
  'heartRateBpm',
  'breathingRateBrpm',
  'relaxationLevel',
  'bloodPressureMmHg',
  'oxygenSaturationPct',
  'ranges',
  'riskLevel',
  'urgent',
  'retakeAdvised',
  'context',
].sort();

const AI_OUTPUT = {
  score: 99,
  riskLevel: 'LOW',
  confidence: 90,
  observations: [{ label: 'heartRate', value: 'made up by the model' }],
  recommendations: [{ title: 'Take a short walk', detail: 'A gentle daily walk is a good habit.', priority: 'LOW' }],
  disclaimer: 'model disclaimer',
};

describe('AssessmentsService (Vitals Scan)', () => {
  let service: AssessmentsService;
  let prisma: {
    assessment: Record<string, jest.Mock>;
    questionnaireAnswer: Record<string, jest.Mock>;
    mediaAsset: Record<string, jest.Mock>;
    aiPromptTemplate: Record<string, jest.Mock>;
    score: Record<string, jest.Mock>;
    reportSection: Record<string, jest.Mock>;
    wellnessSnapshot: Record<string, jest.Mock>;
    consentRecord: Record<string, jest.Mock>;
    $transaction: jest.Mock;
  };
  let aiProvider: { reason: jest.Mock };
  let reportsService: { generateForAssessment: jest.Mock; maybeGenerateWeeklyPulseRollup: jest.Mock };
  let answers: Record<string, unknown>;

  const inProgress = { id: 'a1', userId: 'user-1', type: 'VITALS', status: 'IN_PROGRESS', mode: 'FULL' };

  beforeEach(async () => {
    answers = { vitals: VITALS };
    prisma = {
      assessment: {
        findUnique: jest.fn().mockResolvedValue(inProgress),
        findMany: jest.fn().mockResolvedValue([]),
        update: jest.fn(),
      },
      questionnaireAnswer: {
        upsert: jest.fn(),
        findMany: jest.fn().mockImplementation(() =>
          Promise.resolve(Object.entries(answers).map(([questionKey, answer]) => ({ questionKey, answer }))),
        ),
        findUnique: jest.fn().mockImplementation(({ where }: { where: { assessmentId_questionKey: { questionKey: string } } }) => {
          const key = where.assessmentId_questionKey.questionKey;
          return Promise.resolve(key in answers ? { questionKey: key, answer: answers[key] } : null);
        }),
      },
      mediaAsset: { findMany: jest.fn().mockResolvedValue([]) },
      aiPromptTemplate: { findFirst: jest.fn().mockResolvedValue(null) },
      score: { create: jest.fn(), update: jest.fn() },
      reportSection: { findFirst: jest.fn().mockResolvedValue(null) },
      wellnessSnapshot: { create: jest.fn() },
      consentRecord: {
        findFirst: jest.fn().mockResolvedValue({ granted: true, createdAt: new Date('2030-01-01T00:00:00.000Z') }),
      },
      $transaction: jest.fn().mockResolvedValue(undefined),
    };
    aiProvider = { reason: jest.fn().mockResolvedValue(AI_OUTPUT) };
    reportsService = { generateForAssessment: jest.fn().mockResolvedValue('report-1'), maybeGenerateWeeklyPulseRollup: jest.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        AssessmentsService,
        { provide: PrismaService, useValue: prisma },
        { provide: AI_PROVIDER, useValue: aiProvider },
        { provide: STORAGE_PROVIDER, useValue: { upload: jest.fn(), getBuffer: jest.fn(), delete: jest.fn() } },
        { provide: TRANSCRIPTION_PROVIDER, useValue: { transcribe: jest.fn() } },
        { provide: ReportsService, useValue: reportsService },
        { provide: FeatureFlagsService, useValue: { isEnabled: jest.fn().mockResolvedValue(true) } },
        ConsentService,
      ],
    }).compile();

    service = moduleRef.get(AssessmentsService);
  });

  describe('recordTestResult', () => {
    it('stores a valid vitals result under the vitals key', async () => {
      await service.recordTestResult('user-1', 'a1', { key: 'vitals', value: VITALS as never });
      expect(prisma.questionnaireAnswer.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ create: expect.objectContaining({ questionKey: 'vitals', answer: VITALS }) }),
      );
    });

    it.each([
      ['an extra top-level field', { ...VITALS, extra: 1 }],
      ['beat-by-beat intervals', { ...VITALS, ibiMs: [800, 810] }],
      ['an experimental SpO2 estimate', { ...VITALS, vitals: { ...VITALS.vitals, estimatedSpo2: { value: 97, source: 'CAMERA' } } }],
    ])('rejects %s with a 400 and stores nothing', async (_label, value) => {
      await expect(service.recordTestResult('user-1', 'a1', { key: 'vitals', value: value as never })).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.questionnaireAnswer.upsert).not.toHaveBeenCalled();
    });

    it('rejects any key other than vitals for a Vitals Scan', async () => {
      await expect(service.recordTestResult('user-1', 'a1', { key: 'handCoordination', value: { accuracy: 1 } })).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.questionnaireAnswer.upsert).not.toHaveBeenCalled();
    });
  });

  describe('complete', () => {
    it('saves the rule-based result without any AI call when the user declines', async () => {
      const result = await service.complete('user-1', 'a1', 'en', { aiExplanation: false });

      expect(aiProvider.reason).not.toHaveBeenCalled();
      expect(prisma.$transaction).toHaveBeenCalled();
      expect(prisma.assessment.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ status: 'COMPLETED' }) }),
      );
      expect(result.riskLevel).toBe('LOW');
      expect(result.observations.map((o) => o.label)).toContain('heartRate');
      expect(reportsService.generateForAssessment).toHaveBeenCalledWith(
        'user-1',
        'a1',
        'en',
        expect.objectContaining({ summaryOverride: expect.any(String) }),
      );
    });

    it('records the choice so declined scans can be kept out of AI paths', async () => {
      await service.complete('user-1', 'a1', 'en', { aiExplanation: false });
      expect(prisma.questionnaireAnswer.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ create: expect.objectContaining({ questionKey: VITALS_AI_EXPLANATION_KEY, answer: false }) }),
      );
    });

    it('treats a request with no choice as declined (fails closed)', async () => {
      await service.complete('user-1', 'a1', 'en');
      expect(aiProvider.reason).not.toHaveBeenCalled();
    });

    it('does not need AI consent when the user declines', async () => {
      prisma.consentRecord.findFirst.mockResolvedValue(null);
      await expect(service.complete('user-1', 'a1', 'en', { aiExplanation: false })).resolves.toBeDefined();
    });

    it('refuses with the existing 403 before saving when AI is requested without AI consent', async () => {
      prisma.consentRecord.findFirst.mockResolvedValue(null);
      await expect(service.complete('user-1', 'a1', 'en', { aiExplanation: true })).rejects.toBeInstanceOf(ForbiddenException);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('sends the AI exactly the allowed summary fields and no images', async () => {
      await service.complete('user-1', 'a1', 'en', { aiExplanation: true });

      const request = aiProvider.reason.mock.calls[0][0];
      expect(Object.keys(request.input).sort()).toEqual(ALLOWED_AI_INPUT_KEYS);
      expect(request.images ?? []).toEqual([]);
      expect(JSON.stringify(request.input)).not.toMatch(/user-1|ibi|waveform|skin/i);
    });

    it('adds the AI recommendations but keeps the rules-based risk level, score and observations', async () => {
      prisma.questionnaireAnswer.findUnique.mockImplementation(({ where }: { where: { assessmentId_questionKey: { questionKey: string } } }) =>
        Promise.resolve(
          where.assessmentId_questionKey.questionKey === 'vitals' ? { questionKey: 'vitals', answer: URGENT_VITALS } : null,
        ),
      );

      const result = await service.complete('user-1', 'a1', 'en', { aiExplanation: true });

      expect(result.riskLevel).toBe('HIGH');
      expect(result.score).toBeLessThan(40);
      expect(result.observations.some((o) => o.value === 'made up by the model')).toBe(false);
      expect(result.recommendations[0]?.priority).toBe('HIGH');
      expect(result.recommendations.map((r) => r.title)).toContain('Take a short walk');
      const update = prisma.score.update.mock.calls[0]?.[0];
      expect(update?.data).not.toHaveProperty('value');
      expect(update?.data).not.toHaveProperty('riskLevel');
    });

    it('keeps the saved result and flags the explanation as unavailable when the AI fails', async () => {
      aiProvider.reason.mockRejectedValue(new Error('provider down'));

      const result = await service.complete('user-1', 'a1', 'en', { aiExplanation: true });

      expect(result.riskLevel).toBe('LOW');
      expect(result.explanationUnavailable).toBe(true);
      expect(prisma.$transaction).toHaveBeenCalled();
      expect(reportsService.generateForAssessment).toHaveBeenCalledWith(
        'user-1',
        'a1',
        'en',
        expect.objectContaining({ summaryOverride: expect.any(String) }),
      );
    });

    it('generates the AI report summary only when the user accepted and the AI succeeded', async () => {
      await service.complete('user-1', 'a1', 'en', { aiExplanation: true });
      expect(reportsService.generateForAssessment).toHaveBeenCalledWith('user-1', 'a1', 'en', {});
    });

    it('stores no wellness snapshot when Vitals is the only assessment, so its score never becomes the overall score', async () => {
      prisma.assessment.findMany.mockResolvedValue([]);

      await service.complete('user-1', 'a1', 'en', { aiExplanation: false });

      expect(prisma.wellnessSnapshot.create).not.toHaveBeenCalled();
    });

    it('keeps the overall score from the other assessments when Vitals is not the only one', async () => {
      prisma.assessment.findMany.mockResolvedValue([
        { type: 'FACE', completedAt: new Date('2026-11-20T10:00:00.000Z'), score: { value: 70 } },
      ]);

      await service.complete('user-1', 'a1', 'en', { aiExplanation: false });

      expect(prisma.wellnessSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ overallScore: 70, riskLevel: 'MODERATE' }) }),
      );
    });

    it('logs the scan outcome with categories only, never the values', async () => {
      const log = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);

      await service.complete('user-1', 'a1', 'en', { aiExplanation: false });

      const line = log.mock.calls.map(([message]) => String(message)).find((m) => m.startsWith('vitals_complete')) ?? '';
      expect(line).toContain('path=deterministic');
      expect(line).toContain('quality=GOOD');
      expect(line).toContain('shown=heartRate,breathingRate,relaxationLevel');
      expect(line).toContain('device=bloodPressure,spo2');
      expect(line).toContain('risk=LOW');
      expect(line).toContain('urgent=false');
      expect(line).not.toMatch(/\b(72|15|41|122|78|97|user-1)\b/);
      log.mockRestore();
    });

    it('refuses to complete before a vitals result was recorded', async () => {
      answers = {};
      await expect(service.complete('user-1', 'a1', 'en', { aiExplanation: false })).rejects.toBeInstanceOf(BadRequestException);
    });

    it('writes its Hindi fixed copy when the display language is Hindi', async () => {
      const result = await service.complete('user-1', 'a1', 'hi', { aiExplanation: false });
      expect(result.observations.find((o) => o.label === 'heartRate')?.value).toMatch(/धड़कन/);
    });
  });
});
