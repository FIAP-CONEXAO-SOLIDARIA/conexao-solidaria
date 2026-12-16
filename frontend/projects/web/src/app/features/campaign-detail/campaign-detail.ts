import { Component, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { EmptyState } from '@cs/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { httpStatus } from '../../core/models/problem-details.model';
import { CampaignOverview } from './components/campaign-overview';
import { DonationPanel } from './components/donation-panel';
import { CampaignDetailData } from './services/campaign-detail-data';

/**
 * Detalhe da campanha (`/campanhas/:id`): dados públicos da campanha e, ao lado, o painel de doação.
 * No celular o painel vem logo depois dos números, antes do "Sobre a campanha".
 */
@Component({
  selector: 'cs-campaign-detail',
  imports: [RouterLink, NgIcon, HlmButton, EmptyState, CampaignOverview, DonationPanel],
  providers: [provideIcons({ lucideChevronLeft })],
  templateUrl: './campaign-detail.html',
})
export class CampaignDetail {
  /** Parâmetro `:id` da rota. */
  readonly id = input.required<string>();

  protected readonly campaign = inject(CampaignDetailData).campaign(this.id);
  protected readonly notFound = () =>
    httpStatus(this.campaign.error()?.cause ?? this.campaign.error()) === 404;

  constructor() {
    const title = inject(Title);
    effect(() => {
      if (this.campaign.hasValue()) {
        title.setTitle(`${this.campaign.value().title} | Conexão Solidária`);
      }
    });
  }
}
