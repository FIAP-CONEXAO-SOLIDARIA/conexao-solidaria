/*
 * Regras e conversões do formulário de campanha (RF2 e decisões do CONTEXTO.md).
 * O campo de data do navegador trabalha com `aaaa-mm-dd`; a API, com ISO 8601 em UTC.
 * As datas valem no fuso de Brasília (UTC-3, sem horário de verão desde 2019).
 */

export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 2000;

const BRASILIA_OFFSET_HOURS = 3;

const dayFormat = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'America/Sao_Paulo',
});

/** Hoje em Brasília, no formato do campo de data (`2026-12-18`). */
export function todayInput(now = new Date()): string {
  return dayFormat.format(now);
}

/** Início do dia em Brasília: `2027-02-01` → `2027-02-01T03:00:00.000Z`. */
export function startOfDayIso(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, date, BRASILIA_OFFSET_HOURS)).toISOString();
}

/** Fim do dia em Brasília: `2027-06-30` → `2027-07-01T02:59:59.000Z`. */
export function endOfDayIso(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, date + 1, BRASILIA_OFFSET_HOURS) - 1000).toISOString();
}

/** Erro da data de fim: obrigatória, não pode estar no passado nem antes do início. */
export function endDateProblem(start: string, end: string, today: string): string | null {
  if (!end) {
    return 'Informe a data de fim.';
  }
  if (end < today) {
    return 'A data de fim não pode estar no passado.';
  }
  return start && end < start ? 'A data de fim precisa ser depois do início.' : null;
}
