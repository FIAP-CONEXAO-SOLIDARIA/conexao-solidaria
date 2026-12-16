import { Component, computed, DestroyRef, inject, input, linkedSignal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { EmptyState, formatBrl } from '@cs/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLoaderCircle } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthSession } from '../../core/auth/auth-session';
import { DonationDetails } from '../../core/models/donations.model';
import { httpStatus } from '../../core/models/problem-details.model';
import { CardPaymentForm } from './components/card-payment-form';
import { PaymentResult } from './components/payment-result';
import { PixPayment } from './components/pix-payment';
import { DonationPaymentData } from './services/donation-payment-data';
import { paymentOutcome } from './utils/payment-outcome';

/** Intervalo do polling em `GET /donations/{id}` enquanto o pagamento está em andamento. */
export const PAYMENT_POLL_MS = 2000;

/**
 * Pagamento da doação (`/doacoes/:id/pagamento`): Pix (QR Code e copia e cola) ou cartão.
 * Consulta a doação a cada 2 s enquanto ela está `Pending` e mostra o resultado quando sai desse status.
 */
@Component({
  selector: 'cs-donation-payment',
  imports: [RouterLink, NgIcon, HlmButton, EmptyState, PixPayment, CardPaymentForm, PaymentResult],
  providers: [provideIcons({ lucideLoaderCircle })],
  templateUrl: './donation-payment.html',
})
export class DonationPayment {
  private readonly auth = inject(AuthSession);
  private readonly router = inject(Router);

  /** Parâmetro `:id` da rota. */
  readonly id = input.required<string>();

  protected readonly resource = inject(DonationPaymentData).donation(this.id);

  /**
   * Última resposta boa. Uma falha numa consulta do polling não derruba a tela: ela continua com o
   * que já tinha e tenta de novo na próxima volta.
   */
  protected readonly donation = linkedSignal<
    DonationDetails | undefined,
    DonationDetails | undefined
  >({
    source: () => (this.resource.hasValue() ? this.resource.value() : undefined),
    computation: (next, previous) =>
      next ?? (previous?.value?.id === this.id() ? previous.value : undefined),
  });

  protected readonly outcome = computed(() => {
    const donation = this.donation();
    return donation ? paymentOutcome(donation) : null;
  });
  protected readonly amountLabel = computed(() => formatBrl(this.donation()?.amount ?? 0));
  protected readonly errorStatus = computed(() =>
    httpStatus(this.resource.error()?.cause ?? this.resource.error()),
  );
  /** Leitor de tela ouve quando o pagamento muda de etapa. */
  protected readonly announcement = computed(() => {
    const donation = this.donation();
    if (!donation) {
      return '';
    }
    if (this.outcome()) {
      return this.outcome()?.title ?? '';
    }
    return donation.paymentMethod === 'Card' && donation.card ? 'Processando o pagamento.' : '';
  });

  /** Só consulta de novo quando há algo acontecendo do lado do gateway. */
  private readonly shouldPoll = computed(() => {
    const donation = this.donation();
    return (
      !!donation &&
      donation.status === 'Pending' &&
      (donation.paymentMethod === 'Pix' || donation.card !== null)
    );
  });

  constructor() {
    const poll = setInterval(() => {
      if (this.shouldPoll() && !this.resource.isLoading()) {
        this.resource.reload();
      }
    }, PAYMENT_POLL_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(poll));
  }

  protected signIn(): void {
    this.auth.signIn(this.router.url);
  }
}
