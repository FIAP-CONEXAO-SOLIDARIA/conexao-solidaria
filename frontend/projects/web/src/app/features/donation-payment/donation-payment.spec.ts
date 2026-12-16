import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthSession } from '../../core/auth/auth-session';
import { DonationDetails } from '../../core/models/donations.model';
import { CardTokenizer } from '../../core/payments/card-tokenizer';
import { DonationPayment } from './donation-payment';

const pending: DonationDetails = {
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

describe('DonationPayment', () => {
  let http: HttpTestingController;
  const tokenize = vi.fn();

  function render() {
    TestBed.configureTestingModule({
      imports: [DonationPayment],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthSession,
          useValue: { user: signal(null), accessToken: signal(null), signIn: vi.fn() },
        },
        { provide: CardTokenizer, useValue: { tokenize } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(DonationPayment);
    fixture.componentRef.setInput('id', 'd1');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const respond = async (body: DonationDetails) => {
      http.expectOne('/api/donations/d1').flush(body);
      await fixture.whenStable();
    };
    return { fixture, element, respond };
  }

  afterEach(() => {
    http.verify();
    tokenize.mockReset();
  });

  it('mostra o QR Code, a contagem e o copia e cola do Pix', async () => {
    const { element, respond } = render();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    await respond({ ...pending, pix: { copyPasteCode: '000201PIX', expiresAt } });

    expect(element.querySelector('h1')?.textContent).toContain('Pague R$ 50,00 com Pix');
    expect(element.querySelector('svg[aria-label="QR Code do Pix"] path')).not.toBeNull();
    expect(element.querySelector('[role=timer]')?.textContent).toMatch(/(30:00|29:5\d)/);
    expect(
      element.querySelector<HTMLInputElement>('input[aria-label="Código Pix copia e cola"]')?.value,
    ).toBe('000201PIX');
  });

  it('mostra o agradecimento quando a doação é recebida', async () => {
    const { element, respond } = render();
    await respond({ ...pending, status: 'Received' });
    expect(element.querySelector('h1')?.textContent).toContain('Obrigado pela doação!');
    expect(element.querySelector('a[href="/campanhas/c1"]')).not.toBeNull();
  });

  it('avisa quando a doação não existe', async () => {
    const { fixture, element } = render();
    http
      .expectOne('/api/donations/d1')
      .flush({ status: 404, detail: 'Doação não encontrada.' }, { status: 404, statusText: 'NF' });
    await fixture.whenStable();
    expect(element.textContent).toContain('Doação não encontrada');
  });

  it('no cartão, manda só o token para a API e passa a acompanhar o pagamento', async () => {
    const { fixture, element, respond } = render();
    await respond({ ...pending, paymentMethod: 'Card' });
    tokenize.mockResolvedValue({ token: 'tok_1', brand: 'Visa', last4: '1111' });

    const type = (selector: string, value: string) => {
      const input = element.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    type('#card-number', '4111 1111 1111 1111');
    type('#card-holder', 'MARIA ALVES');
    type('#card-expiry', '12/30');
    type('#card-cvv', '123');
    element.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();

    expect(tokenize).toHaveBeenCalledWith(
      expect.objectContaining({ number: '4111111111111111', expiryMonth: 12, expiryYear: 2030 }),
    );
    const post = http.expectOne('/api/donations/d1/card-payment');
    expect(post.request.body).toEqual({ cardToken: 'tok_1' });
    post.flush(null, { status: 202, statusText: 'Accepted' });
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();

    await respond({ ...pending, paymentMethod: 'Card', card: { brand: 'Visa', last4: '1111' } });
    expect(element.textContent).toContain('Processando o pagamento');
    expect(element.textContent).toContain('Visa final 1111');
  });
});
