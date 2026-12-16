const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
});

/**
 * Data no formato brasileiro, no fuso de Brasília: `'2027-03-12T02:59:59Z'` → `'11/03/2027'`.
 * As APIs mandam datas em ISO 8601 (UTC); a tela sempre mostra o horário da ONG.
 */
export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}
