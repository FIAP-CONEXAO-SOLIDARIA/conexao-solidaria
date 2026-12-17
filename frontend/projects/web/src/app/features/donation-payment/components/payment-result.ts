import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideCircleX, lucideClock } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { DonationDetails } from '../../../core/models/donations.model';
import { PaymentOutcome } from '../utils/payment-outcome';

/** Fim do pagamento: doação recebida, ou recusada, rejeitada ou estornada, com o que fazer a seguir. */
@Component({
  selector: 'cs-payment-result',
  imports: [RouterLink, NgIcon, HlmButton],
  providers: [provideIcons({ lucideCircleCheck, lucideCircleX, lucideClock })],
  host: { class: 'block' },
  template: `
    <section
      class="bg-card border-border rounded-card flex flex-col items-center border px-6 py-12 text-center md:px-10"
      aria-labelledby="payment-result-title"
    >
      <span
        class="flex size-16 items-center justify-center rounded-full"
        [class]="
          outcome().kind === 'success'
            ? 'bg-primary/10 text-primary'
            : 'bg-secondary text-muted-foreground'
        "
      >
        <ng-icon [name]="icon()" size="32" aria-hidden="true" />
      </span>
      <h1 id="payment-result-title" class="text-title-1 mt-6">{{ outcome().title }}</h1>
      <p class="text-muted-foreground mt-3 max-w-md text-[17px]">{{ outcome().description }}</p>

      <div class="mt-8 flex w-full max-w-sm flex-col gap-3">
        <a hlmBtn size="lg" [routerLink]="['/campanhas', donation().campaignId]">
          {{ outcome().actionLabel }}
        </a>
        <a hlmBtn variant="secondary" size="lg" routerLink="/minhas-doacoes">Ver minhas doações</a>
      </div>
    </section>
  `,
})
export class PaymentResult {
  readonly donation = input.required<DonationDetails>();
  readonly outcome = input.required<PaymentOutcome>();

  protected readonly icon = computed(() => {
    if (this.outcome().kind === 'success') {
      return 'lucideCircleCheck';
    }
    return this.donation().statusReason === 'PixExpired' ? 'lucideClock' : 'lucideCircleX';
  });
}
