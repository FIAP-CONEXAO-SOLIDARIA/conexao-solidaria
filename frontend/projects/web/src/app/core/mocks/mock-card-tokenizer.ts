import { Service } from '@angular/core';
import { cardBrand, onlyDigits } from '@cs/ui';
import { CardInput, CardToken, CardTokenizer } from '../payments/card-tokenizer';

/** Cartão de teste que o gateway simulado recusa. Qualquer outro número válido é aprovado. */
export const MOCK_DECLINED_CARD = '4000000000000002';

/** O que o gateway simulado guarda "dentro" do token (no real, fica no gateway). */
export interface MockTokenPayload {
  outcome: 'approved' | 'declined';
  brand: string;
  last4: string;
}

/**
 * Gateway simulado: "tokeniza" o cartão no navegador. Resultado da cobrança, bandeira e final vão
 * no próprio token (`tok_sim_<base64>`), para o handler do MSW saber o que responder.
 */
@Service()
export class MockCardTokenizer extends CardTokenizer {
  async tokenize(card: CardInput): Promise<CardToken> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const digits = onlyDigits(card.number);
    const payload: MockTokenPayload = {
      outcome: digits === MOCK_DECLINED_CARD ? 'declined' : 'approved',
      brand: cardBrand(digits) ?? 'Cartão',
      last4: digits.slice(-4),
    };
    const token = `tok_sim_${btoa(JSON.stringify(payload))}`;
    return { token, brand: payload.brand, last4: payload.last4 };
  }
}

/** Lê o token do gateway simulado; `null` se não for um token dele. */
export function readMockToken(token: string): MockTokenPayload | null {
  if (!token.startsWith('tok_sim_')) {
    return null;
  }
  try {
    return JSON.parse(atob(token.slice('tok_sim_'.length))) as MockTokenPayload;
  } catch {
    return null;
  }
}
