import { describe, expect, it } from 'vitest';
import {
  cardBrand,
  formatCardExpiry,
  formatCardNumber,
  isCardExpiryValid,
  isValidCardNumber,
  parseCardExpiry,
} from './card';
import { formatCpf, isValidCpf, maskCpf, onlyDigits } from './cpf';
import { formatDate } from './date';
import { formatBrl, formatMoneyInput, parseMoneyInput, raisedPercent } from './money';

describe('CPF', () => {
  it('formata enquanto digita', () => {
    expect(formatCpf('123')).toBe('123');
    expect(formatCpf('1234')).toBe('123.4');
    expect(formatCpf('1234567')).toBe('123.456.7');
    expect(formatCpf('1234567890')).toBe('123.456.789-0');
    expect(formatCpf('12345678909')).toBe('123.456.789-09');
  });

  it('ignora letras e corta no 11º dígito', () => {
    expect(formatCpf('a1b2c3.456.789-0999')).toBe('123.456.789-09');
    expect(onlyDigits('123.456.789-09')).toBe('12345678909');
  });

  it('valida os dígitos verificadores', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('52998224725')).toBe(true);
    expect(isValidCpf('529.982.247-24')).toBe(false);
    expect(isValidCpf('123.456.789-00')).toBe(false);
  });

  it('recusa sequências repetidas e tamanho errado', () => {
    expect(isValidCpf('111.111.111-11')).toBe(false);
    expect(isValidCpf('000.000.000-00')).toBe(false);
    expect(isValidCpf('529.982.247')).toBe(false);
  });

  it('mascara para exibição', () => {
    expect(maskCpf('52998224725')).toBe('***.982.247-**');
  });
});

describe('Moeda', () => {
  it('formata em reais', () => {
    expect(formatBrl(1234.5)).toBe('R$ 1.234,50');
    expect(formatBrl(44000, { whole: true })).toBe('R$ 44.000');
  });

  it('máscara do campo de valor entra pela direita', () => {
    expect(formatMoneyInput('')).toBe('');
    expect(formatMoneyInput('1')).toBe('0,01');
    expect(formatMoneyInput('100')).toBe('1,00');
    expect(formatMoneyInput('12345')).toBe('123,45');
    expect(formatMoneyInput('R$ 1.234,567')).toBe('12.345,67');
    expect(formatMoneyInput('000')).toBe('');
  });

  it('converte o texto do campo em número', () => {
    expect(parseMoneyInput('1.234,56')).toBe(1234.56);
    expect(parseMoneyInput('')).toBeNull();
  });

  it('calcula o percentual, inclusive acima da meta', () => {
    expect(raisedPercent(44000, 50000)).toBe(88);
    expect(raisedPercent(33600, 30000)).toBe(112);
    expect(raisedPercent(10, 0)).toBe(0);
  });
});

describe('Data', () => {
  it('mostra a data no fuso de Brasília', () => {
    expect(formatDate('2027-03-12T02:59:59Z')).toBe('11/03/2027');
    expect(formatDate('2027-03-12T15:00:00Z')).toBe('12/03/2027');
  });
});

describe('Cartão', () => {
  it('formata o número em grupos de 4', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
    expect(formatCardNumber('41a11')).toBe('4111');
  });

  it('valida pelo algoritmo de Luhn', () => {
    expect(isValidCardNumber('4111 1111 1111 1111')).toBe(true);
    expect(isValidCardNumber('4111 1111 1111 1112')).toBe(false);
    expect(isValidCardNumber('4111')).toBe(false);
  });

  it('reconhece a bandeira', () => {
    expect(cardBrand('4111')).toBe('Visa');
    expect(cardBrand('5500')).toBe('Mastercard');
    expect(cardBrand('9999')).toBeNull();
  });

  it('formata e confere a validade', () => {
    expect(formatCardExpiry('1230')).toBe('12/30');
    expect(parseCardExpiry('12/30')).toEqual({ month: 12, year: 2030 });
    expect(parseCardExpiry('13/30')).toBeNull();
    const now = new Date(2026, 11, 16);
    expect(isCardExpiryValid('12/26', now)).toBe(true);
    expect(isCardExpiryValid('11/26', now)).toBe(false);
  });
});
