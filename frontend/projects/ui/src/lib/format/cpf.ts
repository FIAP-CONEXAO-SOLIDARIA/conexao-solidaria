/** Mantém só os dígitos de um texto. */
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Formata um CPF enquanto o usuário digita: `12345678909` → `123.456.789-09`.
 * Aceita entrada parcial e ignora qualquer caractere que não seja dígito.
 */
export function formatCpf(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9)].filter(Boolean);
  const check = digits.slice(9, 11);
  return parts.join('.') + (check ? `-${check}` : '');
}

/**
 * Valida o CPF pelos dois dígitos verificadores.
 * Recusa sequências repetidas (ex.: `111.111.111-11`), que passam no cálculo mas não existem.
 */
export function isValidCpf(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  const numbers = [...digits].map(Number);
  const checkDigit = (length: number): number => {
    const sum = numbers
      .slice(0, length)
      .reduce((total, digit, index) => total + digit * (length + 1 - index), 0);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  return checkDigit(9) === numbers[9] && checkDigit(10) === numbers[10];
}

/** Mascara o CPF para exibição e logs: `123.456.789-09` → `***.456.789-**`. */
export function maskCpf(value: string): string {
  const formatted = formatCpf(value);
  if (onlyDigits(formatted).length !== 11) {
    return formatted;
  }
  return `***.${formatted.slice(4, 11)}-**`;
}
