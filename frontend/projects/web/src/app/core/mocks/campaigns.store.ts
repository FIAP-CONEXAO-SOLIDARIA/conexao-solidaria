import { CampaignStatus, TransparencyPanelCampaign } from '../models/campaigns.model';
import { mockCampaigns } from './campaigns.data';
import { mockDonations } from './donations.data';

/** O que a gestão muda numa campanha. Fica no `sessionStorage`: feche a aba para voltar ao início. */
interface CampaignChange {
  status: CampaignStatus;
  closingReason: string | null;
  /** Total congelado no cancelamento (as doações viram estornadas e deixam de somar). */
  frozenTotal?: number;
  refundedTotal?: number;
}

/** Campanha completa do mock, com os dados que só a gestão vê. */
export interface MockCampaign extends TransparencyPanelCampaign {
  refundedTotal: number;
  hasReceivedDonations: boolean;
}

const STORAGE_KEY = 'cs-mock-campaigns';
const CREATED_KEY = 'cs-mock-campaigns-created';

/** Estornado no exemplo do protótipo (a campanha 08 já nasce cancelada). */
const SEED_REFUNDED: Record<string, number> = { '6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c08': 2350 };

/**
 * "Banco" de Campaigns nos mocks: as campanhas de exemplo mais as mudanças de status feitas na
 * gestão. O total soma as doações pagas nesta aba, como faria o Worker com "Doação Recebida".
 */
export const mockCampaignStore = {
  all(now = new Date()): MockCampaign[] {
    const changes = read();
    return [...mockCampaigns, ...readCreated()].map((seed) => {
      const change = changes[seed.id];
      const status = change?.status ?? seed.status;
      const totalRaised =
        change?.frozenTotal ?? seed.totalRaised + mockDonations.receivedTotal(seed.id);
      const time = now.getTime();
      return {
        ...seed,
        status,
        closingReason: change ? change.closingReason : seed.closingReason,
        totalRaised,
        refundedTotal: change?.refundedTotal ?? SEED_REFUNDED[seed.id] ?? 0,
        hasReceivedDonations: totalRaised > 0,
        // Regra do backend: aceita doação se está Ativa e dentro do período.
        acceptsDonations:
          status === 'Active' &&
          Date.parse(seed.startDate) <= time &&
          time <= Date.parse(seed.endDate),
      };
    });
  },
  get(id: string): MockCampaign | undefined {
    return this.all().find((c) => c.id === id);
  },
  /** Campanha nova criada pela gestão (comando `CreateCampaign`). */
  create(campaign: TransparencyPanelCampaign): void {
    sessionStorage.setItem(CREATED_KEY, JSON.stringify([...readCreated(), campaign]));
  },
  /** Muda o status. No cancelamento, estorna as doações pagas e guarda o valor estornado. */
  setStatus(id: string, status: CampaignStatus, closingReason: string | null = null): void {
    const current = this.get(id);
    if (!current) {
      return;
    }
    const change: CampaignChange = { status, closingReason };
    if (status === 'Cancelled') {
      change.frozenTotal = current.totalRaised;
      change.refundedTotal = current.totalRaised;
      mockDonations.refundCampaign(id);
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...read(), [id]: change }));
  },
};

function readCreated(): TransparencyPanelCampaign[] {
  return JSON.parse(sessionStorage.getItem(CREATED_KEY) ?? '[]') as TransparencyPanelCampaign[];
}

function read(): Record<string, CampaignChange> {
  return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, CampaignChange>;
}
