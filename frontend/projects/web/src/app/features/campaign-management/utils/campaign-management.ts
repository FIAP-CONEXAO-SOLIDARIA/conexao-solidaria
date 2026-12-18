import { formatBrl } from '@cs/ui';
import { CampaignStatusAction, ManagerCampaign } from '../../../core/models/campaigns.model';

/** Filtro do controle segmentado: Todas, Ativas, Pausadas, Inativas, Encerradas. */
export type ManagementFilter = 'all' | 'active' | 'paused' | 'inactive' | 'closed';

/** Ação de um botão da linha. `edit` e `history` são links; as outras chamam a API. */
export type RowAction = CampaignStatusAction | 'edit' | 'history';

/** Texto do botão de cada ação. */
export const ACTION_LABEL: Record<RowAction, string> = {
  edit: 'Editar',
  history: 'Ver histórico',
  activate: 'Ativar',
  deactivate: 'Inativar',
  pause: 'Pausar',
  resume: 'Retomar',
  complete: 'Concluir',
  cancel: 'Cancelar',
};

/** Ações que abrem a janela de motivo (CONTEXTO.md: concluir e cancelar exigem motivo). */
export const REASON_ACTIONS: ReadonlySet<CampaignStatusAction> = new Set(['complete', 'cancel']);

/** Como fica o status depois da ação, para a mensagem de sucesso. */
const ACTION_RESULT: Record<CampaignStatusAction, string> = {
  activate: 'ativada e já aparece no painel',
  deactivate: 'inativada e saiu do painel',
  pause: 'pausada. Continua no painel, sem aceitar doações',
  resume: 'retomada e voltou a aceitar doações',
  complete: 'concluída',
  cancel: 'cancelada. As doações pagas serão estornadas',
};

/**
 * Ações disponíveis por status (regras do ciclo de vida, CONTEXTO.md seção 6):
 * - Ativa: editar, pausar, inativar (só sem doações), concluir, cancelar;
 * - Pausada: editar, retomar, concluir, cancelar;
 * - Inativa: editar, ativar, cancelar;
 * - Concluída e Cancelada: só ver o histórico.
 */
export function availableActions(campaign: ManagerCampaign): RowAction[] {
  switch (campaign.status) {
    case 'Active':
      return campaign.hasReceivedDonations
        ? ['edit', 'pause', 'complete', 'cancel']
        : ['edit', 'pause', 'deactivate', 'complete', 'cancel'];
    case 'Paused':
      return ['edit', 'resume', 'complete', 'cancel'];
    case 'Inactive':
      return ['edit', 'activate', 'cancel'];
    default:
      return ['history'];
  }
}

const FILTER_STATUSES: Record<Exclude<ManagementFilter, 'all'>, readonly string[]> = {
  active: ['Active'],
  paused: ['Paused'],
  inactive: ['Inactive'],
  closed: ['Completed', 'Cancelled'],
};

/** Filtra pelo status e pela busca no título (sem diferenciar maiúsculas e acentos). */
export function filterCampaigns(
  campaigns: readonly ManagerCampaign[],
  filter: ManagementFilter,
  query: string,
): ManagerCampaign[] {
  const term = normalize(query.trim());
  return campaigns.filter(
    (c) =>
      (filter === 'all' || FILTER_STATUSES[filter].includes(c.status)) &&
      (!term || normalize(c.title).includes(term)),
  );
}

/**
 * Linha de resumo do topo: "7 campanhas · R$ 211.770 arrecadados no total".
 * Campanha cancelada não conta no total, porque o valor foi estornado.
 */
export function summarizeCampaigns(campaigns: readonly ManagerCampaign[]): string {
  const count = campaigns.length;
  const total = campaigns
    .filter((c) => c.status !== 'Cancelled')
    .reduce((sum, c) => sum + c.totalRaised, 0);
  const label = count === 1 ? '1 campanha' : `${count} campanhas`;
  return `${label} · ${formatBrl(total, { whole: true })} arrecadados no total`;
}

/** Mensagem lida pelo leitor de tela (e mostrada) depois de uma ação. */
export function actionSuccessMessage(action: CampaignStatusAction, title: string): string {
  return `“${title}” ${ACTION_RESULT[action]}.`;
}

/** Período curto da tabela: `01/10/26 – 20/04/27` (fuso de Brasília). */
export function formatPeriod(startIso: string, endIso: string): string {
  return `${shortDate.format(new Date(startIso))} – ${shortDate.format(new Date(endIso))}`;
}

const shortDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: '2-digit',
  timeZone: 'America/Sao_Paulo',
});

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}
