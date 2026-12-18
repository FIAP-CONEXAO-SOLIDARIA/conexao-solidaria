import { http, HttpResponse } from 'msw';
import { apiUrl } from '../config/api-url';
import {
  CampaignStatus,
  CampaignStatusAction,
  CloseCampaignRequest,
  CoverImageUploaded,
  CreateCampaignRequest,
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
const MAX_TITLE = 120;
const MAX_DESCRIPTION = 2000;
const COVER_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const COVER_MAX_BYTES = 5 * 1024 * 1024;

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

  http.post(apiUrl('/management/cover-images'), async ({ request }) => {
    await networkDelay();
    const denied = requireRole(request, 'GestorONG');
    if (denied) {
      return denied;
    }
    const file = (await request.formData()).get('file');
    if (!(file instanceof File) || !COVER_TYPES.has(file.type)) {
      return problemResponse(400, 'Envie uma imagem JPG, PNG ou WebP.', 'Entrada inválida');
    }
    if (file.size > COVER_MAX_BYTES) {
      return problemResponse(400, 'A imagem passa de 5 MB.', 'Entrada inválida');
    }
    // No mock a imagem fica só na memória da aba (blob:). No backend, vai para o armazenamento
    // de arquivos (ver ADR de armazenamento) e a URL é pública.
    const body: CoverImageUploaded = { url: URL.createObjectURL(file) };
    return HttpResponse.json(body, { status: 201 });
  }),

  http.post(apiUrl('/management/campaigns'), async ({ request }) => {
    await networkDelay();
    const denied = requireRole(request, 'GestorONG');
    if (denied) {
      return denied;
    }
    const body = (await request.json()) as Partial<CreateCampaignRequest>;
    const problem = validateNewCampaign(body);
    if (problem) {
      return problemResponse(400, problem, 'Entrada inválida');
    }
    const id = crypto.randomUUID();
    mockCampaignStore.create({
      id,
      title: body.title!.trim(),
      description: body.description!.trim(),
      coverImageUrl: body.coverImageUrl ?? null,
      status: body.status!,
      financialGoal: body.financialGoal!,
      totalRaised: 0,
      startDate: body.startDate!,
      endDate: body.endDate!,
      acceptsDonations: false,
      closingReason: null,
    });
    return HttpResponse.json(toManagerCampaign(mockCampaignStore.get(id)!), { status: 201 });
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

/** Regras do RF2 e da criação (CONTEXTO.md): o `detail` vai direto para a tela. */
function validateNewCampaign(body: Partial<CreateCampaignRequest>): string | null {
  const title = body.title?.trim() ?? '';
  const description = body.description?.trim() ?? '';
  if (!title || title.length > MAX_TITLE) {
    return `Informe o título (até ${MAX_TITLE} caracteres).`;
  }
  if (!description || description.length > MAX_DESCRIPTION) {
    return `Informe a descrição (até ${MAX_DESCRIPTION} caracteres).`;
  }
  if (!(typeof body.financialGoal === 'number' && body.financialGoal > 0)) {
    return 'A meta financeira precisa ser maior que zero.';
  }
  const start = Date.parse(body.startDate ?? '');
  const end = Date.parse(body.endDate ?? '');
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return 'Informe as datas de início e de fim.';
  }
  if (end < Date.now()) {
    return 'A data de fim não pode estar no passado.';
  }
  if (end < start) {
    return 'A data de fim precisa ser depois do início.';
  }
  if (body.status !== 'Active' && body.status !== 'Inactive') {
    return 'Escolha se a campanha nasce ativa ou inativa.';
  }
  return null;
}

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
