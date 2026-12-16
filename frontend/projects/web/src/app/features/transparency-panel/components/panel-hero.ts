import { Component, computed, input } from '@angular/core';
import { formatBrl } from '@cs/ui';
import { TransparencyPanelSummary } from '../../../core/models/campaigns.model';

const count = new Intl.NumberFormat('pt-BR');

/** Abertura do painel: título, frase e os três números da ONG. */
@Component({
  selector: 'cs-panel-hero',
  host: { class: 'block text-center' },
  template: `
    <h1 animate.enter="cs-enter" class="text-display max-md:text-title-1">
      Cada real,<br />à vista.
    </h1>
    <p
      animate.enter="cs-enter"
      style="--cs-stagger: 1"
      class="text-muted-foreground mx-auto mt-4 max-w-xl text-[17px]"
    >
      Veja quanto cada campanha já arrecadou, em tempo real.
    </p>

    <dl
      animate.enter="cs-enter"
      style="--cs-stagger: 2"
      class="mt-10 grid grid-cols-3 gap-3 md:mx-auto md:mt-12 md:max-w-3xl md:gap-6"
      [attr.aria-busy]="!summary()"
    >
      @for (stat of stats(); track stat.label) {
        <div class="flex flex-col-reverse justify-end gap-1">
          <dt class="text-caption md:text-[15px] text-muted-foreground">{{ stat.label }}</dt>
          <dd
            class="text-title-3 sm:text-title-2 md:text-[2.25rem] md:leading-tight md:font-bold md:tracking-tight whitespace-nowrap tabular-nums"
          >
            {{ stat.value }}
          </dd>
        </div>
      }
    </dl>
  `,
})
export class PanelHero {
  /** `undefined` enquanto carrega ou se a chamada falhar: os números aparecem como "—". */
  readonly summary = input<TransparencyPanelSummary | undefined>();

  protected readonly stats = computed(() => {
    const summary = this.summary();
    return [
      {
        label: 'arrecadados',
        value: summary ? formatBrl(summary.totalRaised, { whole: true }) : '—',
      },
      { label: 'doações', value: summary ? count.format(summary.donationsCount) : '—' },
      {
        label: 'campanhas em andamento',
        value: summary ? count.format(summary.ongoingCampaigns) : '—',
      },
    ];
  });
}
