/** Milissegundos que faltam até `expiresAt` (ISO 8601), nunca negativo. */
export function remainingMs(expiresAt: string, now: number): number {
  return Math.max(0, Date.parse(expiresAt) - now);
}

/** Formata o tempo restante como `mm:ss` (ex.: `29:41`). Arredonda para cima o segundo em curso. */
export function formatCountdown(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** Texto do tempo restante para leitor de tela (ex.: "29 minutos e 41 segundos"). */
export function describeCountdown(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const parts = [
    minutes ? `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}` : '',
    seconds ? `${seconds} ${seconds === 1 ? 'segundo' : 'segundos'}` : '',
  ].filter(Boolean);
  return parts.length ? parts.join(' e ') : 'nenhum tempo';
}
