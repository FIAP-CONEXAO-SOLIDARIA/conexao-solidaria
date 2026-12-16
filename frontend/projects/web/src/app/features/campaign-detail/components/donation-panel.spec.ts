import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthSession, SessionUser } from '../../../core/auth/auth-session';
import { CampaignDetails } from '../../../core/models/campaigns.model';
import { DonationPanel } from './donation-panel';

const campaign: CampaignDetails = {
  id: 'c1',
  title: 'Reforma da brinquedoteca',
  description: '',
  coverImageUrl: null,
  status: 'Active',
  financialGoal: 50000,
  totalRaised: 44000,
  startDate: '2026-10-15T03:00:00Z',
  endDate: '2027-01-31T02:59:59Z',
  acceptsDonations: true,
  closingReason: null,
  donationsCount: 314,
};

describe('DonationPanel', () => {
  const user = signal<SessionUser | null>(null);
  const signIn = vi.fn();
  let http: HttpTestingController;

  async function render(details: CampaignDetails) {
    TestBed.configureTestingModule({
      imports: [DonationPanel],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthSession,
          useValue: { user, accessToken: signal(null), signIn, signOut: vi.fn() },
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(DonationPanel);
    fixture.componentRef.setInput('campaign', details);
    TestBed.tick();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => {
    http.verify();
    user.set(null);
  });

  it('pede login ao visitante, sem chamar a API', async () => {
    const { element } = await render(campaign);
    const button = element.querySelector<HTMLButtonElement>('button')!;
    expect(button.textContent).toContain('Entrar para doar');
    button.click();
    expect(signIn).toHaveBeenCalled();
  });

  it('explica quando a campanha não aceita doação', async () => {
    user.set({ id: 'd1', name: 'Maria Alves', roles: ['Doador'] });
    const { element } = await render({ ...campaign, status: 'Paused', acceptsDonations: false });
    expect(element.querySelector('h2')?.textContent).toContain('Doações indisponíveis');
    expect(element.textContent).toContain('pausada');
  });

  it('pede o CPF quando o perfil ainda não tem', async () => {
    user.set({ id: 'd1', name: 'Maria Alves', roles: ['Doador'] });
    const { fixture, element } = await render(campaign);
    http
      .expectOne('/api/donors/me')
      .flush({ id: 'd1', fullName: 'Maria Alves', email: 'm@x.com', maskedCpf: null });
    await fixture.whenStable();
    expect(element.querySelector('#donor-cpf')).not.toBeNull();
  });
});
