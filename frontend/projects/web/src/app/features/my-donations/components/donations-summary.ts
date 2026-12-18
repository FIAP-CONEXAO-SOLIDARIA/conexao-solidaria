import { Component, computed, input } from '@angular/core';
import { formatBrl } from '@cs/ui';
import { DonationsSummary } from '../utils/my-donations';

const count = new Intl.NumberFormat('pt-BR');

/** Os três números do doador: total doado, doações recebidas e campanhas apoiadas. */
@Component({
  selector: 'cs-donations-summary',
  host: { class: 'block' },
  template: `
    <dl class="grid grid-cols-2 gap-x-6 gap-y-6 sm:flex sm:flex-wrap sm:gap-x-16">
      @for (stat of stats(); track stat.label; let first = $first) {
        <div class="flex flex-col-reverse justify-end gap-1" [class.col-span-2]="first">
          <dt class="text-muted-foreground text-[15px]">{{ stat.label }}</dt>
          <dd
            class="text-title-1 md:text-[2.5rem] font-bold whitespace-nowrap tabular-nums md:leading-tight md:tracking-tight"
          >
            {{ stat.value }}
          </dd>
        </div>
      }
    </dl>
  `,
})
export class DonationsSummaryStats {
  readonly summary = input.required<DonationsSummary>();

  protected readonly stats = computed(() => {
    const summary = this.summary();
    return [
      { label: 'Total doado', value: formatBrl(summary.totalDonated) },
      { label: 'Doações recebidas', value: count.format(summary.receivedCount) },
      { label: 'Campanhas apoiadas', value: count.format(summary.campaignsSupported) },
    ];
  });
}
