import { formatDate } from '@cs/ui';
import { CampaignDetails } from '../../../core/models/campaigns.model';

/**
 * Explica por que a campanha não aceita doação agora, ou `null` se aceita.
 * Quem decide é o backend (`acceptsDonations`); aqui só escolhemos a frase.
 */
export function unavailableReason(campaign: CampaignDetails, now: number): string | null {
  if (campaign.acceptsDonations) {
    return null;
  }
  switch (campaign.status) {
    case 'Paused':
      return 'Esta campanha está pausada e não recebe doações no momento. O total arrecadado continua à vista.';
    case 'Completed':
      return 'Esta campanha foi concluída. Obrigado a quem doou!';
    case 'Cancelled':
      return 'Esta campanha foi cancelada e todas as doações foram estornadas aos doadores.';
  }
  if (Date.parse(campaign.startDate) > now) {
    return `As doações para esta campanha começam em ${formatDate(campaign.startDate)}.`;
  }
  return 'Esta campanha não está recebendo doações no momento.';
}
