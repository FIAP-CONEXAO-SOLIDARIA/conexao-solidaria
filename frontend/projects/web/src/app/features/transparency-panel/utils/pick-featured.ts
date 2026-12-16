import { TransparencyPanelCampaign } from '../../../core/models/campaigns.model';

/**
 * Escolhe a campanha em destaque: entre as que aceitam doação agora, a que começou por último.
 * Sem nenhuma aceitando doação, não há destaque.
 */
export function pickFeatured(
  campaigns: readonly TransparencyPanelCampaign[],
): TransparencyPanelCampaign | undefined {
  return campaigns
    .filter((campaign) => campaign.acceptsDonations)
    .reduce<TransparencyPanelCampaign | undefined>(
      (latest, campaign) => (!latest || campaign.startDate > latest.startDate ? campaign : latest),
      undefined,
    );
}
