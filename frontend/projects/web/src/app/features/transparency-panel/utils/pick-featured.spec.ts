import { mockCampaigns } from '../../../core/mocks/campaigns.data';
import { pickFeatured } from './pick-featured';

describe('pickFeatured', () => {
  it('escolhe a campanha que aceita doação e começou por último', () => {
    expect(pickFeatured(mockCampaigns)?.title).toBe('Material escolar para 2027');
  });

  it('ignora campanhas que não aceitam doação', () => {
    const paused = mockCampaigns.filter((c) => c.status === 'Paused');
    expect(pickFeatured(paused)).toBeUndefined();
  });
});
