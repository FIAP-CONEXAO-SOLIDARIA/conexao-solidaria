import { DonationDetails } from '../../../core/models/donations.model';
import { paymentOutcome } from './payment-outcome';

const base: DonationDetails = {
  id: 'd1',
  campaignId: 'c1',
  campaignTitle: 'Reforma da brinquedoteca',
  amount: 50,
  paymentMethod: 'Pix',
  status: 'Pending',
  statusReason: null,
  createdAt: '2026-12-16T12:00:00Z',
  pix: null,
  card: null,
};

describe('paymentOutcome', () => {
  it('não tem resultado enquanto está pendente', () => {
    expect(paymentOutcome(base)).toBeNull();
  });

  it('agradece quando o pagamento é aprovado', () => {
    const outcome = paymentOutcome({ ...base, status: 'Received' });
    expect(outcome?.kind).toBe('success');
    expect(outcome?.description).toContain('R$ 50,00 para Reforma da brinquedoteca');
  });

  it('diferencia Pix expirado de cartão recusado', () => {
    expect(paymentOutcome({ ...base, status: 'Declined', statusReason: 'PixExpired' })?.title).toBe(
      'O código Pix expirou',
    );
    expect(
      paymentOutcome({ ...base, status: 'Declined', statusReason: 'CardDeclined' })?.title,
    ).toBe('Pagamento recusado');
  });
});
