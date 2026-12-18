import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { EmptyState, SegmentedControl, SegmentedOption } from '@cs/ui';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthSession } from '../../core/auth/auth-session';
import { DonationHistory } from './components/donation-history';
import { DonationsSummaryStats } from './components/donations-summary';
import { MyDonationsData } from './services/my-donations-data';
import { DonationFilter, filterDonations, summarizeDonations } from './utils/my-donations';

/** Enquanto houver doação pendente, a lista é consultada de novo neste intervalo. */
export const PENDING_REFRESH_MS = 10_000;

const FILTER_CAPTION: Record<DonationFilter, string> = {
  all: 'Histórico de doações',
  pending: 'Doações pendentes',
  received: 'Doações recebidas',
};

const FILTER_EMPTY: Record<Exclude<DonationFilter, 'all'>, string> = {
  pending: 'Nenhuma doação pendente',
  received: 'Nenhuma doação recebida ainda',
};

/**
 * Minhas doações (`/minhas-doacoes`, read model `MyDonations`): números do doador e o histórico,
 * com filtro Todas / Pendentes / Recebidas. Só para quem está logado.
 */
@Component({
  selector: 'cs-my-donations',
  imports: [
    RouterLink,
    HlmButton,
    EmptyState,
    SegmentedControl,
    DonationsSummaryStats,
    DonationHistory,
  ],
  templateUrl: './my-donations.html',
})
export class MyDonations {
  private readonly auth = inject(AuthSession);
  private readonly router = inject(Router);

  protected readonly signedIn = computed(() => this.auth.user() !== null);
  protected readonly donations = inject(MyDonationsData).donations(this.signedIn);

  protected readonly filterOptions: SegmentedOption<DonationFilter>[] = [
    { value: 'all', label: 'Todas' },
    { value: 'pending', label: 'Pendentes' },
    { value: 'received', label: 'Recebidas' },
  ];
  protected readonly filter = signal<DonationFilter>('all');

  private readonly list = computed(() => (this.donations.hasValue() ? this.donations.value() : []));
  protected readonly summary = computed(() => summarizeDonations(this.list()));
  protected readonly visible = computed(() => filterDonations(this.list(), this.filter()));
  protected readonly caption = computed(() => FILTER_CAPTION[this.filter()]);
  protected readonly filterEmptyTitle = computed(() => {
    const filter = this.filter();
    return filter === 'all' ? '' : FILTER_EMPTY[filter];
  });

  constructor() {
    const refresh = setInterval(() => {
      if (this.list().some((d) => d.status === 'Pending') && !this.donations.isLoading()) {
        this.donations.reload();
      }
    }, PENDING_REFRESH_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(refresh));
  }

  protected signIn(): void {
    this.auth.signIn(this.router.url);
  }
}
