import { http, HttpResponse } from 'msw';
import { apiUrl } from '../config/api-url';
import { DonationIntentAccepted, RegisterDonationIntentRequest } from '../models/donations.model';
import { unauthorized } from './auth-guard';
import { findPublicCampaign } from './campaigns.handlers';
import { mockDonations } from './donations.data';
import { MOCK_DONOR, mockDonorStore } from './donors.data';
import { networkDelay, problemResponse } from './mock-scenario';

const MIN_AMOUNT = 1;

/** Handlers do contexto Donations. Contratos em docs/arquitetura/contratos-api.md. */
export const donationsHandlers = [
  http.post(apiUrl('/donations'), async ({ request }) => {
    await networkDelay();
    const denied = unauthorized(request);
    if (denied) {
      return denied;
    }
    const body = (await request.json()) as RegisterDonationIntentRequest;

    if (
      !(body.amount >= MIN_AMOUNT) ||
      (body.paymentMethod !== 'Pix' && body.paymentMethod !== 'Card')
    ) {
      return problemResponse(400, 'O valor mínimo é R$ 1,00.', 'Entrada inválida');
    }
    if (!mockDonorStore.hasCpf()) {
      return problemResponse(409, 'Informe o seu CPF antes de doar.', 'Conflito');
    }
    const campaign = findPublicCampaign(body.campaignId);
    if (!campaign) {
      return problemResponse(404, 'Campanha não encontrada.', 'Não encontrado');
    }
    if (!campaign.acceptsDonations) {
      return problemResponse(
        409,
        'Esta campanha não está recebendo doações no momento.',
        'Conflito',
      );
    }

    const id = crypto.randomUUID();
    mockDonations.set(id, {
      id,
      campaignId: campaign.id,
      donorId: MOCK_DONOR.id,
      amount: body.amount,
      paymentMethod: body.paymentMethod,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    });
    const accepted: DonationIntentAccepted = { id, status: 'Pending' };
    return HttpResponse.json(accepted, {
      status: 202,
      headers: { Location: apiUrl(`/donations/${id}`) },
    });
  }),
];
