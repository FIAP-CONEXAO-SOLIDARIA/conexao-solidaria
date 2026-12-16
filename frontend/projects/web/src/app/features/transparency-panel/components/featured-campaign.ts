import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { CampaignStatusBadge, formatBrl, formatDate, raisedPercent } from '@cs/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHandHeart } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { TransparencyPanelCampaign } from '../../../core/models/campaigns.model';

/**
 * Campanha em destaque: foto à esquerda e dados à direita no desktop; empilhado no celular.
 * Mesma regra de cor do card: azul só na barra e no Doar.
 */
@Component({
  selector: 'cs-featured-campaign',
  imports: [NgOptimizedImage, NgIcon, HlmButton, HlmProgressImports, CampaignStatusBadge],
  providers: [provideIcons({ lucideHandHeart })],
  host: { class: 'block' },
  template: `
    <article
      class="bg-card border-border grid overflow-hidden rounded-card border md:grid-cols-[5fr_7fr]"
      aria-labelledby="featured-campaign-title"
    >
      <div class="bg-secondary relative aspect-4/3 md:aspect-auto md:min-h-[260px]">
        @if (campaign().coverImageUrl; as src) {
          <img
            [ngSrc]="src"
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 40vw"
            class="object-cover"
          />
        } @else {
          <div class="text-muted-foreground flex size-full items-center justify-center">
            <ng-icon name="lucideHandHeart" size="48" aria-hidden="true" />
          </div>
        }
      </div>

      <div class="flex flex-col justify-center p-6 md:p-8">
        <cs-campaign-status [status]="campaign().status" />
        <h2 id="featured-campaign-title" class="text-title-2 max-md:text-[1.375rem] mt-1">
          <span class="sr-only">Em destaque: </span>{{ campaign().title }}
        </h2>
        <p class="text-muted-foreground mt-3 text-[15px]">{{ campaign().description }}</p>

        <p class="mt-5 flex items-baseline gap-1.5">
          <span class="text-title-2 tabular-nums">{{ raised() }}</span>
          <span class="text-[15px] text-muted-foreground tabular-nums">de {{ goal() }}</span>
        </p>
        <hlm-progress
          class="mt-2"
          [value]="barValue()"
          [attr.aria-label]="'Arrecadado: ' + percent() + '% da meta'"
        >
          <hlm-progress-indicator />
        </hlm-progress>
        <p class="mt-1.5 flex items-center justify-between text-sm">
          <span class="font-semibold tabular-nums">{{ percent() }}%</span>
          <span class="text-muted-foreground">Termina em {{ endDate() }}</span>
        </p>

        <button
          hlmBtn
          type="button"
          class="mt-5 self-start px-8"
          aria-describedby="featured-campaign-title"
          (click)="donate.emit(campaign().id)"
        >
          Doar
        </button>
      </div>
    </article>
  `,
})
export class FeaturedCampaign {
  readonly campaign = input.required<TransparencyPanelCampaign>();
  /** Emite o id da campanha. */
  readonly donate = output<string>();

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
  protected readonly endDate = computed(() => formatDate(this.campaign().endDate));
}
