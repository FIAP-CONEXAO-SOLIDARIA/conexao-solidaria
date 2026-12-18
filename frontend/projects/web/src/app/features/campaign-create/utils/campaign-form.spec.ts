import { endDateProblem, endOfDayIso, startOfDayIso, todayInput } from './campaign-form';

describe('datas da campanha', () => {
  it('converte o dia de Brasília para UTC no início e no fim', () => {
    expect(startOfDayIso('2027-02-01')).toBe('2027-02-01T03:00:00.000Z');
    expect(endOfDayIso('2027-06-30')).toBe('2027-07-01T02:59:59.000Z');
    expect(endOfDayIso('2026-12-31')).toBe('2027-01-01T02:59:59.000Z');
  });

  it('usa o dia de Brasília como hoje', () => {
    // 01:00 UTC ainda é o dia anterior em Brasília.
    expect(todayInput(new Date('2026-12-18T01:00:00Z'))).toBe('2026-12-17');
  });

  it('valida a data de fim', () => {
    const today = '2026-12-18';
    expect(endDateProblem('2026-12-18', '', today)).toBe('Informe a data de fim.');
    expect(endDateProblem('2026-12-01', '2026-12-17', today)).toContain('passado');
    expect(endDateProblem('2027-02-01', '2027-01-31', today)).toContain('depois do início');
    expect(endDateProblem('2026-12-18', '2026-12-18', today)).toBeNull();
  });
});
