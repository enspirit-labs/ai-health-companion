import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { VitalsResult } from '@aidoctor/shared';

import { AI_PROVIDER, type AiProvider } from '../src/ai/ai-provider.interface';
import { FeatureFlagsService } from '../src/feature-flags/feature-flags.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, uniqueTestEmail } from './utils/test-app';

// Vitals Scan against a real app and real Postgres. Run it only
// against a throwaway database with the mock AI, auth and storage providers:
// see the run notes in docs/plans/-plan.md. Synthetic values only.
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

describe('Vitals Scan (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let featureFlags: FeatureFlagsService;
  let accessToken: string;
  const email = uniqueTestEmail('vitals');

  const authed = (method: 'get' | 'post' | 'patch', path: string) =>
    request(app.getHttpServer())[method](path).set('Authorization', `Bearer ${accessToken}`);

  async function setVitalsFlag(enabled: boolean) {
    await prisma.featureFlag.upsert({
      where: { key: 'assessment_vitals' },
      update: { enabled },
      create: { key: 'assessment_vitals', enabled },
    });
    featureFlags.invalidate('assessment_vitals');
  }

  async function startVitals(): Promise<string> {
    const res = await authed('post', '/api/assessments').send({ type: 'VITALS' }).expect(201);
    expect(res.body.inputMode).toBe('INTERACTIVE_TEST');
    return res.body.id as string;
  }

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    featureFlags = app.get(FeatureFlagsService);

    const signupRes = await request(app.getHttpServer()).post('/api/auth/signup').send({
      fullName: 'Vitals Tester',
      email,
      password: 'Passw0rd123',
      confirmPassword: 'Passw0rd123',
      consentCamera: true,
      consentMicrophone: true,
      consentAiProcessing: true,
      confirmedAdult: true,
      acceptedTerms: true,
    });
    accessToken = signupRes.body.tokens.accessToken;
    await setVitalsFlag(true);
  });

  afterAll(async () => {
    await setVitalsFlag(false);
    await prisma.user.deleteMany({ where: { email } });
    await app.close();
  });

  it('walks a Vitals Scan through start -> record -> complete with the flag on', async () => {
    const assessmentId = await startVitals();

    const recordRes = await authed('patch', `/api/assessments/${assessmentId}/data`)
      .send({ key: 'vitals', value: VITALS })
      .expect(200);
    expect(recordRes.body.isReadyToComplete).toBe(true);

    const completeRes = await authed('post', `/api/assessments/${assessmentId}/complete`)
      .send({ aiExplanation: true })
      .expect(200);
    expect(completeRes.body.type).toBe('VITALS');
    expect(completeRes.body.riskLevel).toBe('LOW');
    expect(completeRes.body.observations.map((o: { label: string }) => o.label)).toContain('heartRate');

    const stored = await prisma.assessment.findUniqueOrThrow({ where: { id: assessmentId }, include: { score: true } });
    expect(stored.type).toBe('VITALS');
    expect(stored.status).toBe('COMPLETED');
    expect(stored.score?.riskLevel).toBe('LOW');
  });

  it('refuses a media upload for a Vitals Scan and stores nothing', async () => {
    const assessmentId = await startVitals();

    await authed('post', `/api/assessments/${assessmentId}/media`)
      .attach('file', Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00]), { filename: 'frame.jpg', contentType: 'image/jpeg' })
      .expect(400);

    expect(await prisma.mediaAsset.count({ where: { assessmentId } })).toBe(0);
  });

  it('rejects a Vitals result with an extra field on the real HTTP path, storing nothing', async () => {
    const assessmentId = await startVitals();

    await authed('patch', `/api/assessments/${assessmentId}/data`)
      .send({ key: 'vitals', value: { ...VITALS, ibiMs: [800, 810, 790] } })
      .expect(400);

    expect(await prisma.questionnaireAnswer.count({ where: { assessmentId } })).toBe(0);
  });

  it('saves a declined Vitals Scan without AI and shows it in history', async () => {
    const assessmentId = await startVitals();
    await authed('patch', `/api/assessments/${assessmentId}/data`).send({ key: 'vitals', value: VITALS }).expect(200);

    const completeRes = await authed('post', `/api/assessments/${assessmentId}/complete`)
      .send({ aiExplanation: false })
      .expect(200);
    expect(completeRes.body.type).toBe('VITALS');

    const choice = await prisma.questionnaireAnswer.findUnique({
      where: { assessmentId_questionKey: { assessmentId, questionKey: 'vitalsAiExplanation' } },
    });
    expect(choice?.answer).toBe(false);

    const history = await authed('get', '/api/dashboard/assessments/history').expect(200);
    expect(history.body.map((h: { id: string }) => h.id)).toContain(assessmentId);
  });

  it('sends the coach chat only accepted Vitals Scans, filtered in Postgres', async () => {
    // A fresh user, so only this test's scans are in their history.
    const chatEmail = uniqueTestEmail('vitals-chat');
    const signup = await request(app.getHttpServer()).post('/api/auth/signup').send({
      fullName: 'Vitals Chat Tester',
      email: chatEmail,
      password: 'Passw0rd123',
      confirmPassword: 'Passw0rd123',
      consentCamera: true,
      consentMicrophone: true,
      consentAiProcessing: true,
      confirmedAdult: true,
      acceptedTerms: true,
    });
    const token = signup.body.tokens.accessToken as string;
    const as = (method: 'post' | 'patch', path: string) =>
      request(app.getHttpServer())[method](path).set('Authorization', `Bearer ${token}`);

    const completeScan = async (aiExplanation: boolean) => {
      const start = await as('post', '/api/assessments').send({ type: 'VITALS' }).expect(201);
      await as('patch', `/api/assessments/${start.body.id}/data`).send({ key: 'vitals', value: VITALS }).expect(200);
      await as('post', `/api/assessments/${start.body.id}/complete`).send({ aiExplanation }).expect(200);
    };

    try {
      const aiProvider = app.get<AiProvider>(AI_PROVIDER);
      const chatSpy = jest.spyOn(aiProvider, 'chat');

      await completeScan(false);
      await as('post', '/api/chat/messages').send({ content: 'How am I doing?' }).expect(201);
      const declinedOnly = chatSpy.mock.calls.at(-1)?.[0].context as {
        overallScore: number | null;
        recentAssessments: { type: string }[];
      };
      expect(declinedOnly.recentAssessments.map((a) => a.type)).not.toContain('VITALS');
      expect(declinedOnly.overallScore).toBeNull();

      await completeScan(true);
      await as('post', '/api/chat/messages').send({ content: 'And now?' }).expect(201);
      const withAccepted = chatSpy.mock.calls.at(-1)?.[0].context as { recentAssessments: { type: string }[] };
      expect(withAccepted.recentAssessments.filter((a) => a.type === 'VITALS')).toHaveLength(1);

      chatSpy.mockRestore();
    } finally {
      await prisma.user.deleteMany({ where: { email: chatEmail } });
    }
  });

  it('refuses to start a Vitals Scan once the flag is off', async () => {
    await setVitalsFlag(false);
    await authed('post', '/api/assessments').send({ type: 'VITALS' }).expect(404);
    await setVitalsFlag(true);
  });
});
