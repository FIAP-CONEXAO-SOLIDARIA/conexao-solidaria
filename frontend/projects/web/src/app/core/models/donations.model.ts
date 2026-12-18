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

/** Por que a doação não foi concluída (`Declined` ou `Rejected`). A tela traduz para o texto. */
export type DonationStatusReason =
  /** O Pix não foi pago em 30 minutos. */
  | 'PixExpired'
  /** O emissor do cartão recusou a cobrança. */
  | 'CardDeclined'
  /** A campanha deixou de aceitar doações antes de o pagamento ser cobrado. */
  | 'CampaignNotAcceptingDonations';

/** Cobrança Pix criada pelo gateway (o Worker pede logo depois de consumir a intenção). */
export interface PixCharge {
  /** Código "copia e cola" (BR Code). O QR Code é desenhado a partir dele. */
  copyPasteCode: string;
  /** ISO 8601 (UTC). 30 minutos depois da criação; depois disso a doação vira `Declined`. */
  expiresAt: string;
}

/** Cartão usado no pagamento. Só bandeira e final: número e CVV nunca chegam à API. */
export interface CardSummary {
  brand: string;
  last4: string;
}

/**
 * Resposta do `GET /donations/{id}` (só o próprio doador vê). A tela de pagamento consulta a cada
 * poucos segundos até o status sair de `Pending`.
 */
export interface DonationDetails {
  id: string;
  campaignId: string;
  /** Cópia local do título da campanha, mantida pelo contexto Donations. */
  campaignTitle: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: DonationStatus;
  statusReason: DonationStatusReason | null;
  /** ISO 8601 (UTC). */
  createdAt: string;
  /** Só no Pix; `null` enquanto o gateway ainda não criou a cobrança. */
  pix: PixCharge | null;
  /** Só no Cartão; `null` enquanto o doador não enviou o cartão. */
  card: CardSummary | null;
}

/**
 * Corpo do `POST /donations/{id}/card-payment` (comando `RequestPayment` com cartão).
 * O cartão é tokenizado no navegador pelo gateway; a API recebe só o token.
 */
export interface CardPaymentRequest {
  cardToken: string;
}

/**
 * Item do `GET /donations` (read model `MyDonations`): as doações do doador logado, da mais nova
 * para a mais antiga. O doador vem do JWT.
 */
export interface MyDonation {
  id: string;
  campaignId: string;
  campaignTitle: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: DonationStatus;
  statusReason: DonationStatusReason | null;
  /** ISO 8601 (UTC). */
  createdAt: string;
}
