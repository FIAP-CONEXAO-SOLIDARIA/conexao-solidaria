import { onlyDigits } from './cpf';

/** Formata o número do cartão em grupos de 4 enquanto o usuário digita (até 19 dígitos). */
export function formatCardNumber(value: string): string {
  return (
    onlyDigits(value)
      .slice(0, 19)
      .match(/.{1,4}/g)
      ?.join(' ') ?? ''
  );
}

/** Valida o número do cartão pelo algoritmo de Luhn (13 a 19 dígitos). */
export function isValidCardNumber(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }
  let sum = 0;
  for (let index = 0; index < digits.length; index++) {
    let digit = Number(digits[digits.length - 1 - index]);
    if (index % 2 === 1) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

/** Bandeira pelo início do número; `null` se não reconhecer. */
export function cardBrand(value: string): string | null {
  const digits = onlyDigits(value);
  if (/^4/.test(digits)) {
    return 'Visa';
  }
  if (/^(5[1-5]|2[2-7])/.test(digits)) {
    return 'Mastercard';
  }
  if (/^3[47]/.test(digits)) {
    return 'American Express';
  }
  if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(digits)) {
    return 'Elo';
  }
  return null;
}

/** Formata a validade como `MM/AA` enquanto o usuário digita. */
export function formatCardExpiry(value: string): string {
  const digits = onlyDigits(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

/** Converte `MM/AA` em mês e ano (quatro dígitos); `null` se incompleto ou mês inválido. */
export function parseCardExpiry(value: string): { month: number; year: number } | null {
  const digits = onlyDigits(value);
  if (digits.length !== 4) {
    return null;
  }
  const month = Number(digits.slice(0, 2));
  const year = 2000 + Number(digits.slice(2));
  return month >= 1 && month <= 12 ? { month, year } : null;
}

/** O cartão ainda vale no mês de `now` (a validade vai até o último dia do mês). */
export function isCardExpiryValid(value: string, now = new Date()): boolean {
  const expiry = parseCardExpiry(value);
  if (!expiry) {
    return false;
  }
  return expiry.year * 12 + expiry.month >= now.getFullYear() * 12 + now.getMonth() + 1;
}
