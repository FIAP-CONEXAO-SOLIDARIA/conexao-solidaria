import { http, HttpResponse } from 'msw';
import { apiUrl } from '../config/api-url';
import {
  CampaignDetails,
  TransparencyPanelCampaign,
  TransparencyPanelScope,
  TransparencyPanelSummary,
} from '../models/campaigns.model';
import { mockDonationsCount } from './campaigns.data';
import { mockCampaignStore } from './campaigns.store';
import { currentScenario, networkDelay, problemResponse } from './mock-scenario';

const ongoing = new Set(['Active', 'Paused']);
const closed = new Set(['Completed', 'Cancelled']);

/** Handlers do contexto Campaigns. Contratos em docs/arquitetura/contratos-api.md. */
export const campaignsHandlers = [
  http.get(apiUrl('/campaigns/transparency-panel'), async ({ request }) => {
    await networkDelay();
    const scenario = currentScenario();
    if (scenario === 'erro') {
      return problemResponse();
    }
    const scope: TransparencyPanelScope =
      new URL(request.url).searchParams.get('scope') === 'closed' ? 'closed' : 'ongoing';
    const statuses = scope === 'closed' ? closed : ongoing;
    const body: TransparencyPanelCampaign[] =
      scenario === 'vazio' ? [] : publicCampaigns().filter((c) => statuses.has(c.status));
    return HttpResponse.json(body);
  }),

  http.get(apiUrl('/campaigns/transparency-panel/summary'), async () => {
    await networkDelay();
    const scenario = currentScenario();
    if (scenario === 'erro') {
      return problemResponse();
    }
    const visible = scenario === 'vazio' ? [] : publicCampaigns();
    const body: TransparencyPanelSummary = {
      totalRaised: visible.reduce((sum, c) => sum + c.totalRaised, 0),
      donationsCount: scenario === 'vazio' ? 0 : mockDonationsCount,
      ongoingCampaigns: visible.filter((c) => ongoing.has(c.status)).length,
    };
    return HttpResponse.json(body);
  }),

  http.get(apiUrl('/campaigns/:id'), async ({ params }) => {
    await networkDelay();
    if (currentScenario() === 'erro') {
      return problemResponse();
    }
    const campaign = findPublicCampaign(String(params['id']));
    if (!campaign) {
      return problemResponse(404, 'Campanha não encontrada.', 'Não encontrado');
    }
    const body: CampaignDetails = {
      ...campaign,
      // No backend real o contador vem do evento de valor arrecadado; aqui, uma média de R$ 140.
      donationsCount: Math.round(campaign.totalRaised / 140),
    };
    return HttpResponse.json(body);
  }),
];

/**
 * Campanhas visíveis ao público (Inativa não aparece). Vêm do "banco" do mock, que já soma as
 * doações pagas nesta aba e reflete as mudanças de status feitas na gestão.
 */
function publicCampaigns(): TransparencyPanelCampaign[] {
  return mockCampaignStore
    .all()
    .filter((c) => c.status !== 'Inactive')
    .map(({ refundedTotal: _refunded, hasReceivedDonations: _has, ...campaign }) => campaign);
}

/** Campanha visível ao público pelo id (Inativa não aparece, nem pelo id). */
export function findPublicCampaign(id: string): TransparencyPanelCampaign | undefined {
  return publicCampaigns().find((c) => c.id === id);
}
