import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { CampaignStatusBadge, formatBrl, formatDate, raisedPercent } from '@cs/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHandHeart } from '@ng-icons/lucide';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { CampaignDetails } from '../../../core/models/campaigns.model';

const count = new Intl.NumberFormat('pt-BR');

/** Topo do detalhe: capa, status, título, arrecadado com barra e a faixa de datas e doações. */
@Component({
  selector: 'cs-campaign-overview',
  imports: [NgOptimizedImage, NgIcon, HlmProgressImports, CampaignStatusBadge],
  providers: [provideIcons({ lucideHandHeart })],
  host: { class: 'block' },
  template: `
    <div class="bg-secondary relative aspect-video overflow-hidden rounded-card">
      @if (campaign().coverImageUrl; as src) {
        <img
          [ngSrc]="src"
          alt=""
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          class="object-cover"
        />
      } @else {
        <div class="text-muted-foreground flex size-full items-center justify-center">
          <ng-icon name="lucideHandHeart" size="56" aria-hidden="true" />
        </div>
      }
    </div>

    <cs-campaign-status class="mt-8" [status]="campaign().status" />
    <h1 class="text-title-1 max-md:text-[2rem] mt-1.5">{{ campaign().title }}</h1>

    <p class="mt-6 flex flex-wrap items-baseline gap-x-2">
      <span class="text-title-1 max-md:text-[2rem] tabular-nums">{{ raised() }}</span>
      <span class="text-muted-foreground text-[17px] tabular-nums">de {{ goal() }}</span>
    </p>
    <hlm-progress
      class="mt-3"
      [value]="barValue()"
      [attr.aria-label]="'Arrecadado: ' + percent() + '% da meta'"
    >
      <hlm-progress-indicator />
    </hlm-progress>
    <p class="mt-2 flex items-center justify-between text-sm">
      <span class="font-semibold tabular-nums">{{ percent() }}%</span>
      <span class="text-muted-foreground tabular-nums">{{ remainingLabel() }}</span>
    </p>

    <dl class="border-border mt-8 grid grid-cols-3 gap-4 border-y py-6">
      <div>
        <dt class="text-muted-foreground text-sm">Início</dt>
        <dd class="text-title-3 mt-1 tabular-nums">{{ startDate() }}</dd>
      </div>
      <div>
        <dt class="text-muted-foreground text-sm">
          {{ isClosed() ? 'Terminou em' : 'Termina em' }}
        </dt>
        <dd class="text-title-3 mt-1 tabular-nums">{{ endDate() }}</dd>
      </div>
      <div>
        <dt class="text-muted-foreground text-sm">Doações</dt>
        <dd class="text-title-3 mt-1 tabular-nums">{{ donations() }}</dd>
      </div>
    </dl>
  `,
})
export class CampaignOverview {
  readonly campaign = input.required<CampaignDetails>();

  protected readonly percent = computed(() =>
    raisedPercent(this.campaign().totalRaised, this.campaign().financialGoal),
  );
  protected readonly barValue = computed(() => Math.min(this.percent(), 100));
  protected readonly raised = computed(() =>
    formatBrl(this.campaign().totalRaised, { whole: true }),
  );
  protected readonly goal = computed(() =>
    formatBrl(this.campaign().financialGoal, { whole: true }),
  );
  protected readonly remainingLabel = computed(() => {
    const remaining = this.campaign().financialGoal - this.campaign().totalRaised;
    return remaining > 0 ? `Faltam ${formatBrl(remaining, { whole: true })}` : 'Meta atingida';
  });
  protected readonly isClosed = computed(
    () => this.campaign().status === 'Completed' || this.campaign().status === 'Cancelled',
  );
  protected readonly startDate = computed(() => formatDate(this.campaign().startDate));
  protected readonly endDate = computed(() => formatDate(this.campaign().endDate));
  protected readonly donations = computed(() => count.format(this.campaign().donationsCount));
}
