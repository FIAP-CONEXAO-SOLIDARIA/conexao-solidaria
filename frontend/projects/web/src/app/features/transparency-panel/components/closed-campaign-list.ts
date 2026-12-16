import { Component, input } from '@angular/core';
import { CampaignStatusBadge, formatBrl, raisedPercent } from '@cs/ui';
import { TransparencyPanelCampaign } from '../../../core/models/campaigns.model';

/** Campanhas encerradas (Concluídas e Canceladas) com o total final, em lista compacta. */
@Component({
  selector: 'cs-closed-campaign-list',
  imports: [CampaignStatusBadge],
  host: { class: 'block' },
  template: `
    <ul class="bg-card border-border divide-border divide-y rounded-card border px-6">
      @for (campaign of campaigns(); track campaign.id; let i = $index) {
        <li
          animate.enter="cs-enter"
          [style.--cs-stagger]="i"
          class="flex flex-col gap-1 py-5 md:flex-row md:items-center md:justify-between md:gap-6"
        >
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 class="text-[17px] font-medium">{{ campaign.title }}</h3>
            <cs-campaign-status [status]="campaign.status" />
          </div>
          <p class="text-muted-foreground text-[15px] md:text-end">{{ summary(campaign) }}</p>
        </li>
      }
    </ul>
  `,
})
export class ClosedCampaignList {
  readonly campaigns = input.required<TransparencyPanelCampaign[]>();

  protected summary(campaign: TransparencyPanelCampaign): string {
    if (campaign.status === 'Cancelled') {
      return 'Todas as doações foram estornadas aos doadores.';
    }
    const raised = `${formatBrl(campaign.totalRaised, { whole: true })} arrecadados`;
    return raisedPercent(campaign.totalRaised, campaign.financialGoal) >= 100
      ? `${raised} · meta atingida`
      : `${raised} de ${formatBrl(campaign.financialGoal, { whole: true })}`;
  }
}
