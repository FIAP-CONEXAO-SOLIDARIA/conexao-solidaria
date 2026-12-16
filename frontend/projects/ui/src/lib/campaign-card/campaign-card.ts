import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHandHeart } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { formatBrl, raisedPercent } from '../format/money';
import { CampaignStatus, CampaignStatusBadge } from '../status/campaign-status';

let nextId = 0;

/**
 * Card de campanha do Painel de Transparência (diretiva v3.2).
 *
 * Foto limpa no topo (sem overlay), texto escuro sobre branco, borda cinza de 1px.
 * O azul aparece só na barra e no botão Doar. A largura vem de quem usa:
 * ~280px na faixa horizontal do desktop, largura total empilhada no celular.
 */
@Component({
  selector: 'cs-campaign-card',
  imports: [NgOptimizedImage, NgIcon, HlmButton, HlmProgressImports, CampaignStatusBadge],
  providers: [provideIcons({ lucideHandHeart })],
  host: { class: 'block' },
  template: `
    <article
      class="bg-card border-border flex h-full flex-col overflow-hidden rounded-card border transition-transform duration-(--duration-spring) ease-(--ease-spring) hover:-translate-y-1"
      [attr.aria-labelledby]="titleId"
    >
      <div class="bg-secondary relative aspect-4/3 w-full">
        @if (imageUrl(); as src) {
          <img [ngSrc]="src" [alt]="imageAlt()" fill sizes="(max-width: 640px) 100vw, 280px" class="object-cover" />
        } @else {
          <div class="text-muted-foreground flex size-full items-center justify-center">
            <ng-icon name="lucideHandHeart" size="40" aria-hidden="true" />
          </div>
        }
      </div>

      <div class="flex flex-1 flex-col justify-between gap-3 p-5">
        <div>
          <cs-campaign-status [status]="status()" />
          <h3 [id]="titleId" class="text-title-3 mt-1 leading-snug">{{ title() }}</h3>
        </div>

        <div>
          <p class="flex items-baseline gap-1.5">
            <span class="text-title-3 tabular-nums">{{ raisedLabel() }}</span>
            <span class="text-caption text-muted-foreground tabular-nums">de {{ goalLabel() }}</span>
          </p>
          <hlm-progress
            class="mt-2"
            [value]="barValue()"
            [attr.aria-label]="'Arrecadado: ' + percent() + '% da meta'"
          >
            <hlm-progress-indicator />
          </hlm-progress>
          <p class="mt-1.5 flex items-center justify-between">
            <span class="text-sm font-semibold tabular-nums">{{ percent() }}%</span>
            @if (percent() > 100) {
              <span class="text-caption text-muted-foreground">Meta superada</span>
            }
          </p>

          <button
            hlmBtn
            type="button"
            class="mt-3 w-full"
            [variant]="canDonate() ? 'default' : 'secondary'"
            [disabled]="!canDonate()"
            [attr.aria-describedby]="titleId"
            (click)="donate.emit()"
          >
            {{ canDonate() ? 'Doar' : 'Indisponível' }}
          </button>
        </div>
      </div>
    </article>
  `,
})
export class CampaignCard {
  readonly title = input.required<string>();
  readonly status = input.required<CampaignStatus>();
  /** Valor total arrecadado (doações recebidas). */
  readonly totalRaised = input.required<number>();
  readonly financialGoal = input.required<number>();
  /** Imagem de capa opcional; sem ela, aparece a imagem padrão. */
  readonly imageUrl = input<string | null>(null);
  /** Descrição da foto para leitor de tela. Vazio se for decorativa. */
  readonly imageAlt = input('');
  /**
   * Se a campanha aceita doação agora. Por padrão só `Active`; quem usa pode
   * passar `false` quando a campanha ainda não começou (DataInicio no futuro).
   */
  readonly acceptsDonations = input<boolean | null>(null);

  readonly donate = output<void>();

  protected readonly titleId = `cs-campaign-title-${nextId++}`;
  protected readonly percent = computed(() => raisedPercent(this.totalRaised(), this.financialGoal()));
  protected readonly barValue = computed(() => Math.min(this.percent(), 100));
  protected readonly raisedLabel = computed(() => formatBrl(this.totalRaised(), { whole: true }));
  protected readonly goalLabel = computed(() => formatBrl(this.financialGoal(), { whole: true }));
  protected readonly canDonate = computed(
    () => this.acceptsDonations() ?? this.status() === 'Active',
  );
}
