import { Component, computed, input } from '@angular/core';

/** Status da doação, com os nomes do código (CONTEXTO.md, seção 9). */
export type DonationStatus = 'Pending' | 'Received' | 'Declined' | 'Rejected' | 'Refunded';

export const DONATION_STATUS_LABEL: Record<DonationStatus, string> = {
  Pending: 'Pendente',
  Received: 'Recebida',
  Declined: 'Recusada',
  Rejected: 'Rejeitada',
  Refunded: 'Estornada',
};

/**
 * Status da doação como ponto pequeno + texto, no mesmo estilo do status da campanha.
 * Cinza neutro para todos, como no protótipo; o texto diz o status.
 */
@Component({
  selector: 'cs-donation-status',
  host: {
    class: 'inline-flex items-center gap-1.5 text-caption whitespace-nowrap text-muted-foreground',
    '[attr.data-status]': 'status()',
  },
  template: `
    <span aria-hidden="true" class="bg-status-dot size-1.5 rounded-full"></span>
    {{ label() }}
  `,
})
export class DonationStatusBadge {
  readonly status = input.required<DonationStatus>();
  protected readonly label = computed(() => DONATION_STATUS_LABEL[this.status()]);
}
