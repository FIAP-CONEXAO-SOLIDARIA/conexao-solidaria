import {
  CardSummary,
  DonationStatus,
  DonationStatusReason,
  PaymentMethod,
  PixCharge,
} from '../models/donations.model';
import { MOCK_DONOR } from './donors.data';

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
  /** Doação de exemplo, já contada no total das campanhas (não soma de novo). */
  seed?: true;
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
      .filter((d) => !d.seed && d.campaignId === campaignId && d.status === 'Received')
      .reduce((sum, d) => sum + d.amount, 0);
  },
  /** Doações de um doador, da mais nova para a mais antiga. */
  byDonor(donorId: string): MockDonation[] {
    return Object.values(read())
      .filter((d) => d.donorId === donorId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  /** Campanha cancelada: estorna as doações pagas dela (evento "Doação Estornada"). */
  refundCampaign(campaignId: string): void {
    const all = read();
    for (const donation of Object.values(all)) {
      if (donation.campaignId === campaignId && donation.status === 'Received') {
        all[donation.id] = { ...donation, status: 'Refunded', statusReason: null };
      }
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  },
  save(donation: MockDonation): void {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...read(), [donation.id]: donation }));
  },
};

function read(): Record<string, MockDonation> {
  const stored = sessionStorage.getItem(STORAGE_KEY);
  if (stored === null) {
    // Primeira leitura da aba: começa com o histórico de exemplo do protótipo.
    const seeded = Object.fromEntries(SEED_DONATIONS.map((d) => [d.id, d]));
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  return JSON.parse(stored) as Record<string, MockDonation>;
}

const campaign = (suffix: string) => `6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c${suffix}`;

/** Histórico de exemplo da doadora de teste (mesmos dados do protótipo de Minhas doações). */
const SEED_DONATIONS: MockDonation[] = [
  seed('a1', '04', 'Natal Solidário', 100, 'Card', 'Received', null, '2026-12-02T14:20:00Z'),
  seed(
    'a2',
    '03',
    'Cestas básicas para famílias',
    30,
    'Pix',
    'Rejected',
    'CampaignNotAcceptingDonations',
    '2026-11-20T19:05:00Z',
  ),
  seed(
    'a3',
    '06',
    'Atendimento odontológico infantil',
    120,
    'Pix',
    'Received',
    null,
    '2026-11-05T12:00:00Z',
  ),
  seed(
    'a4',
    '01',
    'Material escolar para 2027',
    80,
    'Card',
    'Declined',
    'CardDeclined',
    '2026-10-28T21:40:00Z',
  ),
  seed('a5', '08', 'Passeio ao parque', 50, 'Card', 'Refunded', null, '2026-09-12T16:30:00Z'),
  seed(
    'a6',
    '01',
    'Material escolar para 2027',
    100,
    'Pix',
    'Received',
    null,
    '2026-09-03T10:15:00Z',
  ),
  seed(
    'a7',
    '02',
    'Reforma da brinquedoteca',
    100,
    'Pix',
    'Received',
    null,
    '2026-08-18T18:00:00Z',
  ),
];

function seed(
  id: string,
  campaignSuffix: string,
  campaignTitle: string,
  amount: number,
  paymentMethod: PaymentMethod,
  status: DonationStatus,
  statusReason: DonationStatusReason | null,
  createdAt: string,
): MockDonation {
  return {
    id: `9c0e5d2a-7f3b-4e8a-b1c6-0000000000${id}`,
    campaignId: campaign(campaignSuffix),
    campaignTitle,
    donorId: MOCK_DONOR.id,
    amount,
    paymentMethod,
    status,
    statusReason,
    createdAt,
    pix: null,
    card: paymentMethod === 'Card' ? { brand: 'Visa', last4: '4242' } : null,
    seed: true,
  };
}
