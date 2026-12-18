import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { EmptyState, formatBrl, ReasonDialog, SegmentedControl, SegmentedOption } from '@cs/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideSearch } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { ManagerCampaign } from '../../core/models/campaigns.model';
import { httpStatus, problemDetail } from '../../core/models/problem-details.model';
import { CampaignActionRequest, CampaignTable } from './components/campaign-table';
import { CampaignManagementData } from './services/campaign-management-data';
import {
  actionSuccessMessage,
  filterCampaigns,
  ManagementFilter,
  REASON_ACTIONS,
  summarizeCampaigns,
} from './utils/campaign-management';

const FILTER_CAPTION: Record<ManagementFilter, string> = {
  all: 'Todas as campanhas',
  active: 'Campanhas ativas',
  paused: 'Campanhas pausadas',
  inactive: 'Campanhas inativas',
  closed: 'Campanhas encerradas',
};

/** Mensagem quando a pessoa chega aqui depois de criar uma campanha (estado da navegação). */
function createdFeedback(): Feedback | null {
  const state = inject(Router).currentNavigation()?.extras.state;
  const title = state?.['created'];
  if (typeof title !== 'string') {
    return null;
  }
  const where =
    state?.['status'] === 'Inactive'
      ? 'Ela está inativa: ative quando quiser publicar.'
      : 'Ela já aparece no painel.';
  return { kind: 'success', text: `Campanha “${title}” criada. ${where}` };
}

interface Feedback {
  kind: 'success' | 'error';
  text: string;
}

/**
 * Gestão de campanhas (`/gestao/campanhas`, read model `ListManagerCampaigns`): todas as campanhas,
 * inclusive inativas, com filtro, busca e as ações de status. Só para `GestorONG`.
 */
@Component({
  selector: 'cs-campaign-management',
  imports: [
    RouterLink,
    NgIcon,
    HlmButton,
    HlmInput,
    EmptyState,
    SegmentedControl,
    ReasonDialog,
    CampaignTable,
  ],
  providers: [provideIcons({ lucidePlus, lucideSearch })],
  templateUrl: './campaign-management.html',
})
export class CampaignManagement {
  private readonly data = inject(CampaignManagementData);
  protected readonly campaigns = this.data.campaigns();

  protected readonly filterOptions: SegmentedOption<ManagementFilter>[] = [
    { value: 'all', label: 'Todas' },
    { value: 'active', label: 'Ativas' },
    { value: 'paused', label: 'Pausadas' },
    { value: 'inactive', label: 'Inativas' },
    { value: 'closed', label: 'Encerradas' },
  ];
  protected readonly filter = signal<ManagementFilter>('all');
  protected readonly query = signal('');

  private readonly list = computed(() => (this.campaigns.hasValue() ? this.campaigns.value() : []));
  protected readonly summary = computed(() => summarizeCampaigns(this.list()));
  protected readonly visible = computed(() =>
    filterCampaigns(this.list(), this.filter(), this.query()),
  );
  protected readonly caption = computed(() => FILTER_CAPTION[this.filter()]);

  /** Campanha com ação em andamento. */
  protected readonly busyId = signal<string | null>(null);
  protected readonly feedback = signal<Feedback | null>(createdFeedback());

  /** Ação que espera o motivo (concluir ou cancelar). */
  protected readonly pending = signal<CampaignActionRequest | null>(null);
  protected readonly dialogOpen = signal(false);
  protected readonly dialogError = signal<string | null>(null);
  protected readonly dialogCopy = computed(() => {
    const pending = this.pending();
    if (!pending) {
      return { heading: '', description: '', confirm: '', destructive: false };
    }
    const { campaign, action } = pending;
    if (action === 'complete') {
      return {
        heading: `Concluir “${campaign.title}”`,
        description:
          'A campanha deixa de aceitar doações e passa para as encerradas do painel, com o total final.',
        confirm: 'Concluir campanha',
        destructive: false,
      };
    }
    return {
      heading: `Cancelar “${campaign.title}”`,
      description: campaign.hasReceivedDonations
        ? `As doações pagas (${formatBrl(campaign.totalRaised, { whole: true })}) serão estornadas automaticamente aos doadores. Esta ação não pode ser desfeita.`
        : 'A campanha ainda não recebeu doações. Esta ação não pode ser desfeita.',
      confirm: 'Cancelar campanha',
      destructive: true,
    };
  });

  protected onAction(request: CampaignActionRequest): void {
    if (REASON_ACTIONS.has(request.action)) {
      this.pending.set(request);
      this.dialogError.set(null);
      this.dialogOpen.set(true);
      return;
    }
    void this.run(request);
  }

  protected onReason(reason: string): void {
    const pending = this.pending();
    if (pending) {
      void this.run(pending, reason);
    }
  }

  private async run({ campaign, action }: CampaignActionRequest, reason?: string): Promise<void> {
    this.busyId.set(campaign.id);
    this.feedback.set(null);
    this.dialogError.set(null);
    try {
      const updated = await this.data.changeStatus(campaign.id, action, reason);
      this.replace(updated);
      this.dialogOpen.set(false);
      this.feedback.set({ kind: 'success', text: actionSuccessMessage(action, updated.title) });
    } catch (error) {
      const text = problemDetail(error, 'Não foi possível concluir a ação. Tente de novo.');
      if (this.dialogOpen()) {
        this.dialogError.set(text);
      } else {
        this.feedback.set({ kind: 'error', text });
      }
      if (httpStatus(error) === 409) {
        // O status mudou em outro lugar: traz a lista atualizada.
        this.campaigns.reload();
      }
    } finally {
      this.busyId.set(null);
    }
  }

  private replace(updated: ManagerCampaign): void {
    this.campaigns.update((list) => list?.map((c) => (c.id === updated.id ? updated : c)));
  }
}
