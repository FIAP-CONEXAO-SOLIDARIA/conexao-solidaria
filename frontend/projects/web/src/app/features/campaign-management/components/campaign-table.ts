import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CampaignStatusBadge, formatBrl, raisedPercent } from '@cs/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideImage } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { CampaignStatusAction, ManagerCampaign } from '../../../core/models/campaigns.model';
import {
  ACTION_LABEL,
  availableActions,
  formatPeriod,
  RowAction,
} from '../utils/campaign-management';

/** Pedido de ação vindo de uma linha (as que chamam a API). */
export interface CampaignActionRequest {
  campaign: ManagerCampaign;
  action: CampaignStatusAction;
}

interface RowButton {
  action: RowAction;
  label: string;
  /** Nome completo para leitor de tela, ex.: "Pausar Natal Solidário". */
  ariaLabel: string;
  /** Rota, para `edit` e `history`. */
  link: string[] | null;
}

interface Row {
  campaign: ManagerCampaign;
  period: string;
  raised: string;
  goal: string;
  percent: number;
  refunded: string | null;
  buttons: RowButton[];
}

/**
 * Lista da gestão: tabela no desktop e cartões no celular (como no protótipo). Cada linha mostra só
 * as ações que o status permite; editar e ver histórico são links, as outras sobem como evento.
 */
@Component({
  selector: 'cs-campaign-table',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    NgIcon,
    HlmButton,
    HlmProgressImports,
    CampaignStatusBadge,
  ],
  providers: [provideIcons({ lucideImage })],
  host: { class: 'block' },
  template: `
    <div class="bg-card border-border rounded-card hidden overflow-hidden border xl:block">
      <table class="w-full text-left">
        <caption class="sr-only">
          {{
            caption()
          }}
        </caption>
        <thead>
          <tr class="border-border text-muted-foreground border-b text-[13px]">
            <th scope="col" class="px-6 py-4 font-medium">Campanha</th>
            <th scope="col" class="px-4 py-4 font-medium">Status</th>
            <th scope="col" class="px-4 py-4 font-medium">Período</th>
            <th scope="col" class="px-4 py-4 font-medium">Arrecadado</th>
            <th scope="col" class="px-6 py-4 text-right font-medium">Ações</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.campaign.id) {
            <tr
              class="border-border border-b last:border-b-0"
              [attr.aria-busy]="busyId() === row.campaign.id"
            >
              <th scope="row" class="px-6 py-4 font-normal">
                <span class="flex items-center gap-4">
                  <ng-container *ngTemplateOutlet="thumb; context: { $implicit: row.campaign }" />
                  <span class="text-[15px] font-semibold">{{ row.campaign.title }}</span>
                </span>
              </th>
              <td class="px-4 py-4"><cs-campaign-status [status]="row.campaign.status" /></td>
              <td class="text-muted-foreground px-4 py-4 whitespace-nowrap tabular-nums">
                {{ row.period }}
              </td>
              <td class="w-60 px-4 py-4">
                <ng-container *ngTemplateOutlet="raised; context: { $implicit: row }" />
              </td>
              <td class="px-6 py-4">
                <div class="-me-3 flex justify-end">
                  <ng-container *ngTemplateOutlet="actions; context: { $implicit: row }" />
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <ul class="grid gap-3 md:grid-cols-2 xl:hidden" [attr.aria-label]="caption()">
      @for (row of rows(); track row.campaign.id) {
        <li
          class="bg-card border-border rounded-card border p-5"
          [attr.aria-busy]="busyId() === row.campaign.id"
        >
          <div class="flex items-start gap-4">
            <ng-container *ngTemplateOutlet="thumb; context: { $implicit: row.campaign }" />
            <div class="min-w-0 flex-1">
              <h3 class="text-[17px] leading-snug font-semibold">{{ row.campaign.title }}</h3>
              <p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <cs-campaign-status [status]="row.campaign.status" />
                <span class="text-muted-foreground text-sm tabular-nums">{{ row.period }}</span>
              </p>
            </div>
          </div>
          <div class="mt-4">
            <ng-container *ngTemplateOutlet="raised; context: { $implicit: row }" />
          </div>
          <div class="border-border -mx-3 mt-4 flex flex-wrap border-t pt-3">
            <ng-container *ngTemplateOutlet="actions; context: { $implicit: row }" />
          </div>
        </li>
      }
    </ul>

    <ng-template #thumb let-campaign>
      @if (campaign.coverImageUrl) {
        <img
          [src]="campaign.coverImageUrl"
          alt=""
          width="64"
          height="48"
          loading="lazy"
          class="bg-secondary h-12 w-16 shrink-0 rounded-lg object-cover"
        />
      } @else {
        <span
          class="bg-secondary text-muted-foreground grid h-12 w-16 shrink-0 place-items-center rounded-lg"
        >
          <ng-icon name="lucideImage" size="18" aria-hidden="true" />
        </span>
      }
    </ng-template>

    <ng-template #raised let-row>
      @if (row.refunded !== null) {
        <p class="text-muted-foreground text-[15px] tabular-nums">{{ row.refunded }}</p>
      } @else {
        <p class="flex items-baseline justify-between gap-3">
          <span class="font-semibold whitespace-nowrap tabular-nums">{{ row.raised }}</span>
          <span class="text-muted-foreground text-[13px] whitespace-nowrap tabular-nums"
            >de {{ row.goal }}</span
          >
        </p>
        <hlm-progress
          class="mt-2"
          [value]="row.percent > 100 ? 100 : row.percent"
          [attr.aria-label]="
            'Arrecadado em ' + row.campaign.title + ': ' + row.percent + '% da meta'
          "
        >
          <hlm-progress-indicator />
        </hlm-progress>
      }
    </ng-template>

    <ng-template #actions let-row>
      @for (button of row.buttons; track button.action) {
        @if (button.link) {
          <a
            hlmBtn
            variant="ghost"
            size="sm"
            [routerLink]="button.link"
            [attr.aria-label]="button.ariaLabel"
          >
            {{ button.label }}
          </a>
        } @else {
          <button
            hlmBtn
            variant="ghost"
            size="sm"
            type="button"
            [class.text-destructive]="button.action === 'cancel'"
            [attr.aria-label]="button.ariaLabel"
            [disabled]="busyId() !== null"
            (click)="request(row.campaign, button.action)"
          >
            {{ button.label }}
          </button>
        }
      }
    </ng-template>
  `,
})
export class CampaignTable {
  readonly campaigns = input.required<readonly ManagerCampaign[]>();
  /** Nome da lista para leitor de tela (ex.: "Campanhas pausadas"). */
  readonly caption = input('Campanhas');
  /** Campanha com ação em andamento: os botões ficam desabilitados até a resposta. */
  readonly busyId = input<string | null>(null);
  readonly act = output<CampaignActionRequest>();

  protected request(campaign: ManagerCampaign, action: RowAction): void {
    if (action !== 'edit' && action !== 'history') {
      this.act.emit({ campaign, action });
    }
  }

  protected readonly rows = computed<Row[]>(() =>
    this.campaigns().map((campaign) => ({
      campaign,
      period: formatPeriod(campaign.startDate, campaign.endDate),
      raised: formatBrl(campaign.totalRaised, { whole: true }),
      goal: formatBrl(campaign.financialGoal, { whole: true }),
      percent: raisedPercent(campaign.totalRaised, campaign.financialGoal),
      refunded:
        campaign.status === 'Cancelled'
          ? campaign.refundedTotal > 0
            ? `${formatBrl(campaign.refundedTotal, { whole: true })} estornados`
            : 'Sem doações para estornar'
          : null,
      buttons: availableActions(campaign).map((action) => ({
        action,
        label: ACTION_LABEL[action],
        ariaLabel: `${ACTION_LABEL[action]} ${campaign.title}`,
        link:
          action === 'edit'
            ? ['/gestao/campanhas', campaign.id, 'editar']
            : action === 'history'
              ? ['/campanhas', campaign.id]
              : null,
      })),
    })),
  );
}
