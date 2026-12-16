import {
  CardSummary,
  DonationStatus,
  DonationStatusReason,
  PaymentMethod,
  PixCharge,
} from '../models/donations.model';

/** Doação guardada pelo mock (o "banco" da API de Doações). */
export interface MockDonation {
  id: string;
  campaignId: string;
  campaignTitle: string;
  donorId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: DonationStatus;
  statusReason: DonationStatusReason | null;
  /** ISO 8601 (UTC). */
  createdAt: string;
  pix: PixCharge | null;
  card: CardSummary | null;
  /** Token recebido no `POST /donations/{id}/card-payment` e quando chegou (ISO 8601). */
  cardToken?: string;
  cardSubmittedAt?: string;
}

const STORAGE_KEY = 'cs-mock-donations';

/**
 * Doações criadas nesta aba. Ficam no `sessionStorage` para a tela de pagamento sobreviver ao
 * recarregar a página; feche a aba para apagar.
 */
export const mockDonations = {
  get(id: string): MockDonation | undefined {
    return read()[id];
  },
  /** Soma das doações recebidas (pagas) nesta aba para a campanha, que o mock junta ao total. */
  receivedTotal(campaignId: string): number {
    return Object.values(read())
      .filter((d) => d.campaignId === campaignId && d.status === 'Received')
      .reduce((sum, d) => sum + d.amount, 0);
  },
  save(donation: MockDonation): void {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...read(), [donation.id]: donation }));
  },
};

function read(): Record<string, MockDonation> {
  return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, MockDonation>;
}
