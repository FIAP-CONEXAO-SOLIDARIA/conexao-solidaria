import { http, HttpResponse } from 'msw';
import { apiUrl } from '../config/api-url';
import {
  CardPaymentRequest,
  DonationDetails,
  DonationIntentAccepted,
  MyDonation,
  RegisterDonationIntentRequest,
} from '../models/donations.model';
import { unauthorized } from './auth-guard';
import { findPublicCampaign } from './campaigns.handlers';
import { MockDonation, mockDonations } from './donations.data';
import { readMockToken } from './mock-card-tokenizer';
import { MOCK_DONOR, mockDonorStore } from './donors.data';
import { currentScenario, networkDelay, problemResponse } from './mock-scenario';
import { mockPixCode } from './pix-code';

const MIN_AMOUNT = 1;
const SECOND = 1000;
/** Tempo que o "Worker" leva para pedir a cobrança Pix ao gateway. */
const PIX_CHARGE_DELAY = 1.5 * SECOND;
/** O Pix de teste é "pago" sozinho depois deste tempo (exceto no cenário `pix-expirado`). */
const PIX_PAID_AFTER = 15 * SECOND;
const PIX_EXPIRES_IN = 30 * 60 * SECOND;
const PIX_EXPIRES_IN_SCENARIO = 20 * SECOND;
/** Tempo do gateway para responder a cobrança no cartão. */
const CARD_PROCESSING = 2.5 * SECOND;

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
    mockDonations.save({
      id,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      donorId: MOCK_DONOR.id,
      amount: body.amount,
      paymentMethod: body.paymentMethod,
      status: 'Pending',
      statusReason: null,
      createdAt: new Date().toISOString(),
      pix: null,
      card: null,
    });
    const accepted: DonationIntentAccepted = { id, status: 'Pending' };
    return HttpResponse.json(accepted, {
      status: 202,
      headers: { Location: apiUrl(`/donations/${id}`) },
    });
  }),

  http.get(apiUrl('/donations'), async ({ request }) => {
    await networkDelay();
    const denied = unauthorized(request);
    if (denied) {
      return denied;
    }
    const scenario = currentScenario();
    if (scenario === 'erro') {
      return problemResponse();
    }
    const now = Date.now();
    const body: MyDonation[] =
      scenario === 'vazio'
        ? []
        : mockDonations.byDonor(MOCK_DONOR.id).map((stored) => {
            const donation = advance(stored, now);
            mockDonations.save(donation);
            return toMyDonation(donation);
          });
    return HttpResponse.json(body);
  }),

  http.get(apiUrl('/donations/:id'), async ({ request, params }) => {
    await networkDelay();
    const denied = unauthorized(request);
    if (denied) {
      return denied;
    }
    const stored = findOwnDonation(String(params['id']));
    if (!stored) {
      return donationNotFound();
    }
    const donation = advance(stored, Date.now());
    mockDonations.save(donation);
    return HttpResponse.json(toDetails(donation));
  }),

  http.post(apiUrl('/donations/:id/card-payment'), async ({ request, params }) => {
    await networkDelay();
    const denied = unauthorized(request);
    if (denied) {
      return denied;
    }
    const donation = findOwnDonation(String(params['id']));
    if (!donation) {
      return donationNotFound();
    }
    const body = (await request.json()) as CardPaymentRequest;
    const token = readMockToken(body.cardToken ?? '');
    if (!token) {
      return problemResponse(400, 'Não foi possível ler os dados do cartão.', 'Entrada inválida');
    }
    if (donation.paymentMethod !== 'Card' || donation.status !== 'Pending' || donation.card) {
      return problemResponse(
        409,
        'Esta doação não está aguardando pagamento com cartão.',
        'Conflito',
      );
    }
    mockDonations.save({
      ...donation,
      card: { brand: token.brand, last4: token.last4 },
      cardToken: body.cardToken,
      cardSubmittedAt: new Date().toISOString(),
    });
    return new HttpResponse(null, { status: 202 });
  }),
];

/** Só a dona da doação vê (o id do doador vem do JWT); para os outros, 404. */
function findOwnDonation(id: string): MockDonation | undefined {
  const donation = mockDonations.get(id);
  return donation?.donorId === MOCK_DONOR.id ? donation : undefined;
}

function donationNotFound() {
  return problemResponse(404, 'Doação não encontrada.', 'Não encontrado');
}

/**
 * Faz o tempo andar para a doação pendente, como o Worker e o gateway fariam: cria a cobrança Pix,
 * "recebe" o Pix ou o deixa expirar, e responde a cobrança no cartão.
 */
function advance(donation: MockDonation, now: number): MockDonation {
  if (donation.status !== 'Pending') {
    return donation;
  }
  const created = Date.parse(donation.createdAt);

  if (donation.paymentMethod === 'Pix') {
    if (now - created < PIX_CHARGE_DELAY) {
      return donation;
    }
    const expiring = currentScenario() === 'pix-expirado';
    const pix = donation.pix ?? {
      copyPasteCode: mockPixCode(donation.amount, donation.id),
      expiresAt: new Date(
        created + (expiring ? PIX_EXPIRES_IN_SCENARIO : PIX_EXPIRES_IN),
      ).toISOString(),
    };
    if (now >= Date.parse(pix.expiresAt)) {
      return { ...donation, pix, status: 'Declined', statusReason: 'PixExpired' };
    }
    if (!expiring && now - created >= PIX_PAID_AFTER) {
      return { ...donation, pix, status: 'Received' };
    }
    return { ...donation, pix };
  }

  if (donation.cardToken && donation.cardSubmittedAt) {
    if (now - Date.parse(donation.cardSubmittedAt) < CARD_PROCESSING) {
      return donation;
    }
    return readMockToken(donation.cardToken)?.outcome === 'declined'
      ? { ...donation, status: 'Declined', statusReason: 'CardDeclined' }
      : { ...donation, status: 'Received' };
  }
  return donation;
}

function toMyDonation(donation: MockDonation): MyDonation {
  return {
    id: donation.id,
    campaignId: donation.campaignId,
    campaignTitle: donation.campaignTitle,
    amount: donation.amount,
    paymentMethod: donation.paymentMethod,
    status: donation.status,
    statusReason: donation.statusReason,
    createdAt: donation.createdAt,
  };
}

function toDetails(donation: MockDonation): DonationDetails {
  return {
    id: donation.id,
    campaignId: donation.campaignId,
    campaignTitle: donation.campaignTitle,
    amount: donation.amount,
    paymentMethod: donation.paymentMethod,
    status: donation.status,
    statusReason: donation.statusReason,
    createdAt: donation.createdAt,
    pix: donation.pix,
    card: donation.card,
  };
}
