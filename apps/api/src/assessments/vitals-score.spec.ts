import { RISK_LEVELS, scoreForRiskLevel } from '@aidoctor/shared';
import { riskLevelForScore } from '../common/risk-level.util';

describe('Vitals score and risk level', () => {
  describe('scoreForRiskLevel', () => {
    it.each(RISK_LEVELS.map((level) => [level]))(
      'maps the %s score back to the same risk level through riskLevelForScore',
      (level) => {
        expect(riskLevelForScore(scoreForRiskLevel(level))).toBe(level);
      },
    );
  });
});
