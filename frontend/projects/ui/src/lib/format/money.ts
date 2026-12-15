import { onlyDigits } from './cpf';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const brlWhole = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});
const decimal = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** `1234.5` → `R$ 1.234,50`. Com `whole`, sem centavos: `R$ 1.235`. */
export function formatBrl(value: number, options: { whole?: boolean } = {}): string {
  // Intl usa espaço não separável depois de "R$"; trocamos pelo espaço comum para facilitar testes e cópia.
  return (options.whole ? brlWhole : brl).format(value).replace(/ /g, ' ');
}

/**
 * Máscara de moeda para campo de valor: os dígitos entram pela direita, como em app de banco.
 * `'1'` → `'0,01'`, `'12345'` → `'123,45'`, `'R$ 1.234,567'` → `'12.345,67'`.
 * Campo vazio continua vazio.
 */
export function formatMoneyInput(value: string): string {
  const digits = onlyDigits(value).replace(/^0+/, '').slice(0, 13);
  if (!digits) {
    return '';
  }
  return decimal.format(Number(digits) / 100);
}

/** Converte o texto do campo de valor em número: `'1.234,56'` → `1234.56`. Vazio vira `null`. */
export function parseMoneyInput(value: string): number | null {
  const digits = onlyDigits(value);
  return digits ? Number(digits) / 100 : null;
}

/** Percentual arrecadado, arredondado. Pode passar de 100 (a meta não encerra a campanha). */
export function raisedPercent(raised: number, goal: number): number {
  if (goal <= 0) {
    return 0;
  }
  return Math.round((raised / goal) * 100);
}
