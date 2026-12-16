import { formatBrl } from '@cs/ui';
import { DonationDetails } from '../../../core/models/donations.model';

/** Texto da tela de resultado de uma doação que saiu de `Pending`. */
export interface PaymentOutcome {
  kind: 'success' | 'failure';
  title: string;
  description: string;
  /** Texto do botão principal, que leva de volta à campanha. */
  actionLabel: string;
}

/** Resultado para mostrar; `null` enquanto a doação ainda aguarda pagamento. */
export function paymentOutcome(donation: DonationDetails): PaymentOutcome | null {
  const amount = formatBrl(donation.amount);
  switch (donation.status) {
    case 'Pending':
      return null;
    case 'Received':
      return {
        kind: 'success',
        title: 'Obrigado pela doação!',
        description: `Recebemos ${amount} para ${donation.campaignTitle}. O valor já entra no total da campanha.`,
        actionLabel: 'Ver a campanha',
      };
    case 'Refunded':
      return {
        kind: 'failure',
        title: 'Doação estornada',
        description: `A campanha foi cancelada e os ${amount} foram devolvidos para você.`,
        actionLabel: 'Ver a campanha',
      };
    case 'Rejected':
      return {
        kind: 'failure',
        title: 'Doação não concluída',
        description:
          'A campanha deixou de receber doações antes de o pagamento ser feito. Nada foi cobrado.',
        actionLabel: 'Ver a campanha',
      };
    case 'Declined':
      return donation.statusReason === 'PixExpired'
        ? {
            kind: 'failure',
            title: 'O código Pix expirou',
            description:
              'O pagamento não foi feito em 30 minutos, então a doação foi cancelada. Nada foi cobrado.',
            actionLabel: 'Fazer nova doação',
          }
        : {
            kind: 'failure',
            title: 'Pagamento recusado',
            description:
              'O emissor do cartão recusou a cobrança e nada foi cobrado. Tente outro cartão ou pague com Pix.',
            actionLabel: 'Tentar de novo',
          };
  }
}
