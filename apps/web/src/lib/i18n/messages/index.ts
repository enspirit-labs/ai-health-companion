import type { Messages } from '../language-provider';
import { assessmentQuestionMessages } from './assessment-questions';
import { assessmentsMessages } from './assessments';
import { authMessages } from './auth';
import { cameraAssessmentMessages } from './camera-assessments';
import { escalationMessages } from './escalation';
import { gamesMessages } from './games';
import { landingMessages } from './landing';
import { legalMessages } from './legal';
import { mockModeMessages } from './mock-mode';
import { movementTestMessages } from './movement-tests';
import { observationLabelMessages } from './observation-labels';
import { reportsMessages } from './reports';
import { settingsMessages } from './settings';
import { chatMessages } from './chat';
import { commonMessages } from './common';
import { dailyPulseMessages } from './daily-pulse';
import { dashboardMessages } from './dashboard';
import { onboardingMessages } from './onboarding';
import { questionnaireMessages } from './questionnaire';
import { signupMessages } from './signup';
import { techniqueMessages } from './technique';
import { wellnessLabelMessages } from './wellness-labels';
import { vitalsMessages } from './vitals';

/**
 * Every screen's message file, by name. A new message file must be added here
 * so messages.test.ts can check it is complete for every offered language.
 */
export const ALL_MESSAGES: Record<string, Messages<unknown>> = {
  common: commonMessages,
  chat: chatMessages,
  signup: signupMessages,
  onboarding: onboardingMessages,
  dailyPulse: dailyPulseMessages,
  questionnaire: questionnaireMessages,
  dashboard: dashboardMessages,
  wellnessLabels: wellnessLabelMessages,
  vitals: vitalsMessages,
  landing: landingMessages,
  auth: authMessages,
  mockMode: mockModeMessages,
  legal: legalMessages,
  assessments: assessmentsMessages,
  assessmentQuestions: assessmentQuestionMessages,
  escalation: escalationMessages,
  cameraAssessments: cameraAssessmentMessages,
  movementTests: movementTestMessages,
  games: gamesMessages,
  reports: reportsMessages,
  settings: settingsMessages,
  observationLabels: observationLabelMessages,
  technique: techniqueMessages,
};
