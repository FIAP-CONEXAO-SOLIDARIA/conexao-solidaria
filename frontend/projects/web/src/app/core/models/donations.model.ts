/*
 * Contratos do contexto Donations consumidos pelo frontend.
 * Nomes em inglês conforme CONTEXTO.md, seção 9. Documentação: docs/arquitetura/contratos-api.md.
 */

export type PaymentMethod = 'Pix' | 'Card';

/** Status da doação (mesmos valores do backend). */
export type DonationStatus = 'Pending' | 'Received' | 'Declined' | 'Rejected' | 'Refunded';

/** Corpo do `POST /donations` (comando `RegisterDonationIntent`). O doador vem do JWT. */
export interface RegisterDonationIntentRequest {
  campaignId: string;
  /** Em reais, mínimo de R$ 1,00. */
  amount: number;
  paymentMethod: PaymentMethod;
}

/**
 * Resposta `202 Accepted` do `POST /donations` (com `Location: /donations/{id}`).
 * A intenção foi publicada no broker; o pagamento é acompanhado em `GET /donations/{id}`.
 */
export interface DonationIntentAccepted {
  id: string;
  status: DonationStatus;
}
