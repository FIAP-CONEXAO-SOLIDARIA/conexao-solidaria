import { MyDonation } from '../../../core/models/donations.model';

/** Filtro do histórico: todas, só pendentes ou só recebidas. */
export type DonationFilter = 'all' | 'pending' | 'received';

/** Números do topo da tela. Só contam as doações recebidas (pagamento aprovado). */
export interface DonationsSummary {
  totalDonated: number;
  receivedCount: number;
  campaignsSupported: number;
}

export function summarizeDonations(donations: readonly MyDonation[]): DonationsSummary {
  const received = donations.filter((d) => d.status === 'Received');
  return {
    totalDonated: received.reduce((sum, d) => sum + d.amount, 0),
    receivedCount: received.length,
    campaignsSupported: new Set(received.map((d) => d.campaignId)).size,
  };
}

export function filterDonations(
  donations: readonly MyDonation[],
  filter: DonationFilter,
): MyDonation[] {
  switch (filter) {
    case 'pending':
      return donations.filter((d) => d.status === 'Pending');
    case 'received':
      return donations.filter((d) => d.status === 'Received');
    default:
      return [...donations];
  }
}

/** Explicação curta embaixo do nome da campanha; `null` quando o status já diz tudo (Recebida). */
export function donationNote(donation: MyDonation): string | null {
  const card = donation.paymentMethod === 'Card';
  switch (donation.status) {
    case 'Pending':
      return card ? 'Aguardando o pagamento com cartão' : 'Aguardando o pagamento do Pix';
    case 'Declined':
      return donation.statusReason === 'PixExpired'
        ? 'O Pix não foi pago em 30 minutos'
        : 'O cartão foi recusado pelo banco';
    case 'Rejected':
      return 'A campanha não estava recebendo doações quando processamos a doação';
    case 'Refunded':
      return card
        ? 'Campanha cancelada. O valor voltou para o seu cartão'
        : 'Campanha cancelada. O valor voltou para a sua conta';
    default:
      return null;
  }
}
