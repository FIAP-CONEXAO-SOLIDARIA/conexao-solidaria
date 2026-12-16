import { DonationStatus, PaymentMethod } from '../models/donations.model';

/** Doação guardada pelo mock (o "banco" da API de Doações). */
export interface MockDonation {
  id: string;
  campaignId: string;
  donorId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: DonationStatus;
  /** ISO 8601 (UTC). */
  createdAt: string;
}

/** Doações criadas nesta aba. Recarregar a página apaga. */
export const mockDonations = new Map<string, MockDonation>();
