import { http, HttpResponse } from 'msw';
import { apiUrl } from '../config/api-url';
import {
  CampaignStatus,
  CampaignStatusAction,
  CloseCampaignRequest,
  ManagerCampaign,
} from '../models/campaigns.model';
import { requireRole } from './auth-guard';
import { MockCampaign, mockCampaignStore } from './campaigns.store';
import { currentScenario, networkDelay, problemResponse } from './mock-scenario';

/** Regra de cada ação: de quais status sai, para qual vai e se pede motivo. */
const ACTIONS: Record<
  CampaignStatusAction,
  { from: readonly CampaignStatus[]; to: CampaignStatus; reason?: true }
> = {
  activate: { from: ['Inactive'], to: 'Active' },
  deactivate: { from: ['Active'], to: 'Inactive' },
  pause: { from: ['Active'], to: 'Paused' },
  resume: { from: ['Paused'], to: 'Active' },
  complete: { from: ['Active', 'Paused'], to: 'Completed', reason: true },
  cancel: { from: ['Active', 'Paused', 'Inactive'], to: 'Cancelled', reason: true },
};

const MAX_REASON = 500;

/** Handlers da gestão de campanhas (só `GestorONG`). Contratos em docs/arquitetura/contratos-api.md. */
export const campaignManagementHandlers = [
  http.get(apiUrl('/management/campaigns'), async ({ request }) => {
    await networkDelay();
    const denied = requireRole(request, 'GestorONG');
    if (denied) {
      return denied;
    }
    const scenario = currentScenario();
    if (scenario === 'erro') {
      return problemResponse();
    }
    const body: ManagerCampaign[] =
      scenario === 'vazio'
        ? []
        : mockCampaignStore
            .all()
            .sort((a, b) => b.startDate.localeCompare(a.startDate))
            .map(toManagerCampaign);
    return HttpResponse.json(body);
  }),

  http.post(apiUrl('/management/campaigns/:id/:action'), async ({ request, params }) => {
    await networkDelay();
    const denied = requireRole(request, 'GestorONG');
    if (denied) {
      return denied;
    }
    const action = String(params['action']) as CampaignStatusAction;
    const rule = ACTIONS[action];
    if (!rule) {
      return problemResponse(404, 'Ação desconhecida.', 'Não encontrado');
    }
    const campaign = mockCampaignStore.get(String(params['id']));
    if (!campaign) {
      return problemResponse(404, 'Campanha não encontrada.', 'Não encontrado');
    }

    let reason: string | null = null;
    if (rule.reason) {
      const body = (await request.json().catch(() => ({}))) as Partial<CloseCampaignRequest>;
      reason = typeof body.reason === 'string' ? body.reason.trim() : '';
      if (!reason || reason.length > MAX_REASON) {
        return problemResponse(
          400,
          `Informe o motivo (até ${MAX_REASON} caracteres).`,
          'Entrada inválida',
        );
      }
    }

    const conflict = conflictFor(action, campaign, rule.from);
    if (conflict) {
      return problemResponse(409, conflict, 'Conflito');
    }

    mockCampaignStore.setStatus(campaign.id, rule.to, reason);
    return HttpResponse.json(toManagerCampaign(mockCampaignStore.get(campaign.id)!));
  }),
];

/** Regras de negócio do ciclo de vida (CONTEXTO.md, seção 6). */
function conflictFor(
  action: CampaignStatusAction,
  campaign: MockCampaign,
  from: readonly CampaignStatus[],
): string | null {
  if (!from.includes(campaign.status)) {
    return 'O status da campanha mudou. Atualize a lista e tente de novo.';
  }
  if (action === 'deactivate' && campaign.hasReceivedDonations) {
    return 'Campanha com doações não pode ser inativada. Pause, conclua ou cancele.';
  }
  if (action === 'resume' && Date.parse(campaign.endDate) <= Date.now()) {
    return 'A data fim já passou. Prorrogue a campanha antes de retomar.';
  }
  return null;
}

function toManagerCampaign(campaign: MockCampaign): ManagerCampaign {
  return {
    id: campaign.id,
    title: campaign.title,
    coverImageUrl: campaign.coverImageUrl,
    status: campaign.status,
    financialGoal: campaign.financialGoal,
    totalRaised: campaign.totalRaised,
    refundedTotal: campaign.refundedTotal,
    hasReceivedDonations: campaign.hasReceivedDonations,
    startDate: campaign.startDate,
    endDate: campaign.endDate,
    closingReason: campaign.closingReason,
  };
}
