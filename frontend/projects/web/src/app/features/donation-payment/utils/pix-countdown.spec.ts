import { describeCountdown, formatCountdown, remainingMs } from './pix-countdown';

describe('pix-countdown', () => {
  it('calcula o tempo restante sem ficar negativo', () => {
    const now = Date.parse('2026-12-16T12:00:00Z');
    expect(remainingMs('2026-12-16T12:30:00Z', now)).toBe(30 * 60 * 1000);
    expect(remainingMs('2026-12-16T11:59:00Z', now)).toBe(0);
  });

  it('formata como mm:ss', () => {
    expect(formatCountdown(30 * 60 * 1000)).toBe('30:00');
    expect(formatCountdown((29 * 60 + 41) * 1000)).toBe('29:41');
    expect(formatCountdown(400)).toBe('00:01');
    expect(formatCountdown(0)).toBe('00:00');
  });

  it('descreve o tempo para leitor de tela', () => {
    expect(describeCountdown((29 * 60 + 41) * 1000)).toBe('29 minutos e 41 segundos');
    expect(describeCountdown(60 * 1000)).toBe('1 minuto');
  });
});
