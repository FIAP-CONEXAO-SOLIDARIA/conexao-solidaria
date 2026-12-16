import { CampaignDetails } from '../../../core/models/campaigns.model';
import { unavailableReason } from './donation-availability';

const base: CampaignDetails = {
  id: '1',
  title: 'Campanha',
  description: '',
  coverImageUrl: null,
  status: 'Active',
  financialGoal: 1000,
  totalRaised: 0,
  startDate: '2027-01-10T03:00:00Z',
  endDate: '2027-02-10T02:59:59Z',
  acceptsDonations: true,
  closingReason: null,
  donationsCount: 0,
};
const now = Date.parse('2026-12-16T12:00:00Z');

describe('unavailableReason', () => {
  it('não explica nada quando a campanha aceita doação', () => {
    expect(unavailableReason(base, now)).toBeNull();
  });

  it('explica pausa, conclusão e cancelamento', () => {
    expect(
      unavailableReason({ ...base, status: 'Paused', acceptsDonations: false }, now),
    ).toContain('pausada');
    expect(
      unavailableReason({ ...base, status: 'Completed', acceptsDonations: false }, now),
    ).toContain('concluída');
    expect(
      unavailableReason({ ...base, status: 'Cancelled', acceptsDonations: false }, now),
    ).toContain('estornadas');
  });

  it('avisa quando as doações ainda não começaram', () => {
    expect(unavailableReason({ ...base, acceptsDonations: false }, now)).toBe(
      'As doações para esta campanha começam em 10/01/2027.',
    );
  });
});
