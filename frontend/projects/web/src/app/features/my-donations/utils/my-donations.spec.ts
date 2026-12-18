import { MyDonation } from '../../../core/models/donations.model';
import { donationNote, filterDonations, summarizeDonations } from './my-donations';

const donation = (overrides: Partial<MyDonation>): MyDonation => ({
  id: 'd',
  campaignId: 'c1',
  campaignTitle: 'Campanha',
  amount: 100,
  paymentMethod: 'Pix',
  status: 'Received',
  statusReason: null,
  createdAt: '2026-12-01T12:00:00Z',
  ...overrides,
});

describe('my-donations', () => {
  const list = [
    donation({ id: '1', amount: 100 }),
    donation({ id: '2', amount: 50, campaignId: 'c2' }),
    donation({ id: '3', amount: 70 }),
    donation({ id: '4', amount: 30, status: 'Pending' }),
    donation({ id: '5', amount: 80, status: 'Declined', statusReason: 'CardDeclined' }),
  ];

  it('soma só as doações recebidas e conta campanhas distintas', () => {
    expect(summarizeDonations(list)).toEqual({
      totalDonated: 220,
      receivedCount: 3,
      campaignsSupported: 2,
    });
  });

  it('filtra pendentes e recebidas', () => {
    expect(filterDonations(list, 'pending').map((d) => d.id)).toEqual(['4']);
    expect(filterDonations(list, 'received')).toHaveLength(3);
    expect(filterDonations(list, 'all')).toHaveLength(5);
  });

  it('explica cada status que não é recebida', () => {
    expect(donationNote(list[0])).toBeNull();
    expect(donationNote(list[3])).toBe('Aguardando o pagamento do Pix');
    expect(donationNote(list[4])).toBe('O cartão foi recusado pelo banco');
    expect(donationNote(donation({ status: 'Refunded', paymentMethod: 'Card' }))).toContain(
      'voltou para o seu cartão',
    );
  });
});
