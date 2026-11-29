import { render, screen } from '@testing-library/react';

import { RiskLevelBadge } from './risk-level-badge';
import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';

describe('RiskLevelBadge', () => {
  it.each([
    ['LOW', 'On track'],
    ['MODERATE', 'On track'],
    ['ELEVATED', 'Worth a look'],
    ['HIGH', 'Talk to someone'],
  ] as const)('shows %s as the wellness signal "%s"', (riskLevel, label) => {
    render(<RiskLevelBadge riskLevel={riskLevel} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it.each(['LOW', 'MODERATE', 'ELEVATED', 'HIGH'] as const)('never uses risk wording or critical styling for %s', (riskLevel) => {
    const { container } = render(<RiskLevelBadge riskLevel={riskLevel} />);
    expect(container).not.toHaveTextContent(/risk|high|elevated|moderate|low|critical|abnormal/i);
    expect(container.innerHTML).not.toMatch(/critical/);
  });
});

describe('RiskLevelBadge in Hindi', () => {
  afterEach(() => clearSavedLanguage());

  it.each([
    ['LOW', 'सही राह पर'],
    ['MODERATE', 'सही राह पर'],
    ['ELEVATED', 'एक नज़र डालें'],
    ['HIGH', 'किसी से बात करें'],
  ] as const)('shows %s as the wellness signal "%s"', async (riskLevel, label) => {
    await renderInLanguage(<RiskLevelBadge riskLevel={riskLevel} />, 'hi');
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
