import { Component, computed, input } from '@angular/core';

/** Status da campanha, com os nomes do código (CONTEXTO.md, seção 9). */
export type CampaignStatus = 'Inactive' | 'Active' | 'Paused' | 'Completed' | 'Cancelled';

export const CAMPAIGN_STATUS_LABEL: Record<CampaignStatus, string> = {
  Inactive: 'Inativa',
  Active: 'Ativa',
  Paused: 'Pausada',
  Completed: 'Concluída',
  Cancelled: 'Cancelada',
};

/**
 * Status como ponto pequeno + texto. Cinza neutro para todos; vermelho só em Cancelada.
 * O texto sempre acompanha o ponto, então a cor nunca é a única pista.
 */
@Component({
  selector: 'cs-campaign-status',
  host: {
    class: 'inline-flex items-center gap-1.5 text-caption whitespace-nowrap text-muted-foreground',
    '[attr.data-status]': 'status()',
  },
  template: `
    <span
      aria-hidden="true"
      class="size-1.5 rounded-full"
      [class]="status() === 'Cancelled' ? 'bg-destructive' : 'bg-status-dot'"
    ></span>
    {{ label() }}
  `,
})
export class CampaignStatusBadge {
  readonly status = input.required<CampaignStatus>();
  protected readonly label = computed(() => CAMPAIGN_STATUS_LABEL[this.status()]);
}
