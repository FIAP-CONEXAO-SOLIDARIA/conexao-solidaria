import { ManagerCampaign } from '../../../core/models/campaigns.model';
import {
  actionSuccessMessage,
  availableActions,
  filterCampaigns,
  formatPeriod,
  summarizeCampaigns,
} from './campaign-management';

const managerCampaign = (overrides: Partial<ManagerCampaign> = {}): ManagerCampaign => ({
  id: 'c1',
  title: 'Natal Solidário',
  coverImageUrl: null,
  status: 'Active',
  financialGoal: 30000,
  totalRaised: 1000,
  refundedTotal: 0,
  hasReceivedDonations: true,
  startDate: '2026-11-01T03:00:00Z',
  endDate: '2026-12-24T02:59:59Z',
  closingReason: null,
  ...overrides,
});

describe('availableActions', () => {
  it('segue o ciclo de vida de cada status', () => {
    expect(availableActions(managerCampaign())).toEqual(['edit', 'pause', 'complete', 'cancel']);
    expect(availableActions(managerCampaign({ status: 'Paused' }))).toEqual([
      'edit',
      'resume',
      'complete',
      'cancel',
    ]);
    expect(availableActions(managerCampaign({ status: 'Inactive' }))).toEqual([
      'edit',
      'activate',
      'cancel',
    ]);
    expect(availableActions(managerCampaign({ status: 'Completed' }))).toEqual(['history']);
    expect(availableActions(managerCampaign({ status: 'Cancelled' }))).toEqual(['history']);
  });

  it('só oferece inativar para campanha ativa sem doações', () => {
    expect(
      availableActions(managerCampaign({ hasReceivedDonations: false, totalRaised: 0 })),
    ).toContain('deactivate');
    expect(availableActions(managerCampaign())).not.toContain('deactivate');
  });
});

describe('filterCampaigns', () => {
  const list = [
    managerCampaign({ id: 'a', title: 'Natal Solidário' }),
    managerCampaign({ id: 'b', title: 'Cestas básicas', status: 'Paused' }),
    managerCampaign({ id: 'c', title: 'Passeio', status: 'Cancelled' }),
    managerCampaign({ id: 'd', title: 'Inverno', status: 'Completed' }),
  ];

  it('filtra por status; encerradas juntam concluídas e canceladas', () => {
    expect(filterCampaigns(list, 'paused', '').map((c) => c.id)).toEqual(['b']);
    expect(filterCampaigns(list, 'closed', '').map((c) => c.id)).toEqual(['c', 'd']);
    expect(filterCampaigns(list, 'all', '')).toHaveLength(4);
  });

  it('busca no título sem diferenciar maiúsculas e acentos', () => {
    expect(filterCampaigns(list, 'all', 'SOLIDARIO').map((c) => c.id)).toEqual(['a']);
    expect(filterCampaigns(list, 'all', ' básicas ').map((c) => c.id)).toEqual(['b']);
  });
});

describe('summarizeCampaigns', () => {
  it('conta todas e soma o arrecadado sem as canceladas (estornadas)', () => {
    expect(
      summarizeCampaigns([
        managerCampaign({ totalRaised: 44000 }),
        managerCampaign({ totalRaised: 16000, status: 'Paused' }),
        managerCampaign({ totalRaised: 2350, status: 'Cancelled' }),
      ]),
    ).toBe('3 campanhas · R$ 60.000 arrecadados no total');
    expect(summarizeCampaigns([managerCampaign({ totalRaised: 0 })])).toBe(
      '1 campanha · R$ 0 arrecadados no total',
    );
  });
});

describe('formatação', () => {
  it('mostra o período curto no fuso de Brasília', () => {
    expect(formatPeriod('2026-11-01T03:00:00Z', '2026-12-24T02:59:59Z')).toBe(
      '01/11/26 – 23/12/26',
    );
  });

  it('monta a mensagem de sucesso', () => {
    expect(actionSuccessMessage('pause', 'Natal Solidário')).toBe(
      '“Natal Solidário” pausada. Continua no painel, sem aceitar doações.',
    );
  });
});
