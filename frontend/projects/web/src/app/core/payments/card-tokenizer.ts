import { CardSummary } from '../models/donations.model';

/** Dados digitados no formulário. Ficam só na memória da tela e vão direto para o gateway. */
export interface CardInput {
  number: string;
  holderName: string;
  /** Mês (1 a 12). */
  expiryMonth: number;
  /** Ano com quatro dígitos. */
  expiryYear: number;
  cvv: string;
}

/** Resultado da tokenização: o token que vai para a nossa API e o resumo para mostrar na tela. */
export interface CardToken extends CardSummary {
  token: string;
}

/**
 * Tokenização do cartão no navegador, feita pelo SDK do gateway de pagamento. Assim número e CVV
 * nunca passam pela nossa API. Hoje a implementação é o gateway simulado (`MockCardTokenizer`).
 */
export abstract class CardTokenizer {
  abstract tokenize(card: CardInput): Promise<CardToken>;
}
