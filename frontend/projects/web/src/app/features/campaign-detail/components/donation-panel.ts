import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthSession } from '../../../core/auth/auth-session';
import { CampaignDetails } from '../../../core/models/campaigns.model';
import { DonationCheckout } from '../services/donation-checkout';
import { unavailableReason } from '../utils/donation-availability';
import { DonationForm } from './donation-form';

/**
 * Cartão "Fazer uma doação" da coluna direita. Mostra um de quatro estados:
 * campanha sem aceitar doação, visitante (entrar para doar), carregando o perfil ou o formulário.
 */
@Component({
  selector: 'cs-donation-panel',
  imports: [RouterLink, HlmButton, DonationForm],
  host: { class: 'block' },
  template: `
    <section
      class="bg-card border-border rounded-card border p-6 md:p-8"
      aria-labelledby="donation-panel-title"
    >
      <h2 id="donation-panel-title" class="text-title-2 mb-6">
        {{ unavailable() ? 'Doações indisponíveis' : 'Fazer uma doação' }}
      </h2>

      @if (unavailable(); as reason) {
        <p class="text-muted-foreground text-[15px]">{{ reason }}</p>
        <a hlmBtn variant="secondary" class="mt-6 w-full" routerLink="/">Ver outras campanhas</a>
      } @else if (!auth.user()) {
        <p class="text-muted-foreground text-[15px]">
          Entre ou cadastre-se para doar. Depois você acompanha cada doação em Minhas doações.
        </p>
        <button hlmBtn type="button" size="lg" class="mt-6 w-full" (click)="signIn()">
          Entrar para doar
        </button>
      } @else if (profile.error()) {
        <p role="alert" class="text-muted-foreground text-[15px]">
          Não foi possível carregar os seus dados.
        </p>
        <button
          hlmBtn
          variant="secondary"
          type="button"
          class="mt-6 w-full"
          (click)="profile.reload()"
        >
          Tentar de novo
        </button>
      } @else if (profile.hasValue()) {
        <cs-donation-form
          [campaignId]="campaign().id"
          [needsCpf]="profile.value().maskedCpf === null"
          (cpfProvided)="profile.reload()"
        />
      } @else {
        <p role="status" class="text-muted-foreground text-[15px]">Carregando…</p>
      }
    </section>
  `,
})
export class DonationPanel {
  protected readonly auth = inject(AuthSession);
  private readonly router = inject(Router);

  readonly campaign = input.required<CampaignDetails>();

  protected readonly unavailable = computed(() => unavailableReason(this.campaign(), Date.now()));
  protected readonly profile = inject(DonationCheckout).donorProfile(
    computed(() => this.auth.user() !== null && !this.unavailable()),
  );

  protected signIn(): void {
    this.auth.signIn(this.router.url);
  }
}
