import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { CampaignCard, EmptyState, SegmentedControl, SegmentedOption } from '@cs/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { TransparencyPanelScope } from '../../core/models/campaigns.model';
import { ClosedCampaignList } from './components/closed-campaign-list';
import { FeaturedCampaign } from './components/featured-campaign';
import { PanelHero } from './components/panel-hero';
import { pickFeatured } from './utils/pick-featured';
import { TransparencyPanelData } from './services/transparency-panel-data';

/** De quanto em quanto tempo o painel busca os totais de novo (o Worker atualiza em segundo plano). */
const REFRESH_INTERVAL_MS = 30_000;

/**
 * Painel de Transparência (público, RF4): números da ONG, campanha em destaque e campanhas
 * em andamento ou encerradas, escolhidas no controle segmentado.
 */
@Component({
  selector: 'cs-transparency-panel',
  imports: [
    CampaignCard,
    ClosedCampaignList,
    EmptyState,
    FeaturedCampaign,
    HlmButton,
    NgIcon,
    PanelHero,
    SegmentedControl,
  ],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight })],
  templateUrl: './transparency-panel.html',
})
export class TransparencyPanel {
  private readonly data = inject(TransparencyPanelData);
  private readonly router = inject(Router);

  protected readonly scopeOptions: SegmentedOption<TransparencyPanelScope>[] = [
    { value: 'ongoing', label: 'Em andamento' },
    { value: 'closed', label: 'Encerradas' },
  ];
  /** Cards cinza mostrados enquanto a lista carrega. */
  protected readonly placeholders = [1, 2, 3, 4];
  protected readonly scope = signal<TransparencyPanelScope>('ongoing');

  protected readonly summary = this.data.summary();
  /** Em andamento: sempre carregadas (alimentam o destaque e a faixa). */
  protected readonly ongoing = this.data.campaigns(signal<TransparencyPanelScope>('ongoing'));
  /** Encerradas: só chamam a API quando o filtro está em "Encerradas". */
  protected readonly closed = this.data.campaigns(
    computed(() => (this.scope() === 'closed' ? 'closed' : undefined)),
  );
  /** A lista que o filtro está mostrando agora. */
  protected readonly current = computed(() =>
    this.scope() === 'ongoing' ? this.ongoing : this.closed,
  );

  /** `value()` lança erro quando o recurso falhou; estas listas ficam vazias nesse caso. */
  private readonly ongoingList = computed(() =>
    this.ongoing.hasValue() ? this.ongoing.value() : [],
  );
  protected readonly closedList = computed(() =>
    this.closed.hasValue() ? this.closed.value() : [],
  );

  protected readonly featured = computed(() => pickFeatured(this.ongoingList()));
  protected readonly stripCampaigns = computed(() => {
    const featuredId = this.featured()?.id;
    return this.ongoingList().filter((campaign) => campaign.id !== featuredId);
  });

  private readonly strip = viewChild<ElementRef<HTMLElement>>('strip');

  constructor() {
    const timer = setInterval(() => this.reloadAll(), REFRESH_INTERVAL_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected donate(campaignId: string): void {
    void this.router.navigate(['/campanhas', campaignId]);
  }

  protected reloadAll(): void {
    this.summary.reload();
    this.ongoing.reload();
    if (this.scope() === 'closed') {
      this.closed.reload();
    }
  }

  /** Setas do desktop: rolam a faixa uma "página" (a largura visível) para o lado. */
  protected scrollStrip(direction: -1 | 1): void {
    const element = this.strip()?.nativeElement;
    element?.scrollBy({ left: direction * element.clientWidth * 0.9, behavior: 'smooth' });
  }
}
