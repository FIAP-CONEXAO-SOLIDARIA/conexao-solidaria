import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthSession, SessionUser } from '../../core/auth/auth-session';
import { MyDonation } from '../../core/models/donations.model';
import { MyDonations } from './my-donations';

const donation = (overrides: Partial<MyDonation>): MyDonation => ({
  id: 'd1',
  campaignId: 'c1',
  campaignTitle: 'Reforma da brinquedoteca',
  amount: 100,
  paymentMethod: 'Pix',
  status: 'Received',
  statusReason: null,
  createdAt: '2026-12-02T12:00:00Z',
  ...overrides,
});

describe('MyDonations', () => {
  let http: HttpTestingController;

  function render(user: SessionUser | null) {
    TestBed.configureTestingModule({
      imports: [MyDonations],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthSession,
          useValue: { user: signal(user), accessToken: signal(null), signIn: vi.fn() },
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(MyDonations);
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => http.verify());

  it('pede login ao visitante e não chama a API', async () => {
    const { fixture, element } = render(null);
    await fixture.whenStable();
    http.expectNone('/api/donations');
    expect(element.textContent).toContain('Entre para ver suas doações');
  });

  it('mostra os números e o histórico, com link para continuar o pagamento pendente', async () => {
    const { fixture, element } = render({ id: 'u1', name: 'Maria', roles: ['Doador'] });
    http
      .expectOne('/api/donations')
      .flush([
        donation({ id: 'p1', status: 'Pending', amount: 50 }),
        donation({ id: 'r1', amount: 100 }),
        donation({ id: 'r2', amount: 120, campaignId: 'c2', campaignTitle: 'Natal Solidário' }),
      ]);
    await fixture.whenStable();

    const stats = element.querySelector('dl')?.textContent ?? '';
    expect(stats).toContain('R$ 220,00');
    expect(stats).toContain('Campanhas apoiadas');
    expect(element.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(element.querySelector('a[href="/doacoes/p1/pagamento"]')).not.toBeNull();
  });

  it('filtra só as pendentes', async () => {
    const { fixture, element } = render({ id: 'u1', name: 'Maria', roles: ['Doador'] });
    http
      .expectOne('/api/donations')
      .flush([donation({ id: 'p1', status: 'Pending' }), donation({ id: 'r1' })]);
    await fixture.whenStable();

    element.querySelector<HTMLInputElement>('input[type=radio][value=pending]')!.click();
    await fixture.whenStable();
    expect(element.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(element.querySelector('table caption')?.textContent).toContain('Doações pendentes');
  });

  it('convida a fazer a primeira doação quando a lista está vazia', async () => {
    const { fixture, element } = render({ id: 'u1', name: 'Maria', roles: ['Doador'] });
    http.expectOne('/api/donations').flush([]);
    await fixture.whenStable();
    expect(element.textContent).toContain('Você ainda não fez doações');
  });
});
