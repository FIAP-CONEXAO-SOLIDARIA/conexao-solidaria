import { http, HttpResponse } from 'msw';
import { apiUrl } from '../config/api-url';
import {
  TransparencyPanelCampaign,
  TransparencyPanelScope,
  TransparencyPanelSummary,
} from '../models/campaigns.model';
import { mockCampaigns, mockDonationsCount } from './campaigns.data';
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
      scenario === 'vazio' ? [] : mockCampaigns.filter((c) => statuses.has(c.status));
    return HttpResponse.json(body);
  }),

  http.get(apiUrl('/campaigns/transparency-panel/summary'), async () => {
    await networkDelay();
    const scenario = currentScenario();
    if (scenario === 'erro') {
      return problemResponse();
    }
    const visible =
      scenario === 'vazio' ? [] : mockCampaigns.filter((c) => c.status !== 'Inactive');
    const body: TransparencyPanelSummary = {
      totalRaised: visible.reduce((sum, c) => sum + c.totalRaised, 0),
      donationsCount: scenario === 'vazio' ? 0 : mockDonationsCount,
      ongoingCampaigns: visible.filter((c) => ongoing.has(c.status)).length,
    };
    return HttpResponse.json(body);
  }),
];
