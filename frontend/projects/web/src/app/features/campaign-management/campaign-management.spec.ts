import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ManagerCampaign } from '../../core/models/campaigns.model';
import { CampaignManagement } from './campaign-management';

const managerCampaign = (overrides: Partial<ManagerCampaign>): ManagerCampaign => ({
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

describe('CampaignManagement', () => {
  let http: HttpTestingController;

  beforeAll(() => {
    // O jsdom não implementa o <dialog> modal.
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
      this.open = false;
    };
  });

  async function render() {
    TestBed.configureTestingModule({
      imports: [CampaignManagement],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(CampaignManagement);
    fixture.detectChanges();
    http.expectOne('/api/management/campaigns').flush([
      managerCampaign({ id: 'a', title: 'Natal Solidário', totalRaised: 33600 }),
      managerCampaign({
        id: 'b',
        title: 'Mutirão de leitura',
        status: 'Inactive',
        totalRaised: 0,
        hasReceivedDonations: false,
      }),
      managerCampaign({
        id: 'c',
        title: 'Passeio ao parque',
        status: 'Cancelled',
        totalRaised: 2350,
        refundedTotal: 2350,
      }),
    ]);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  const button = (element: HTMLElement, label: string) =>
    element.querySelector<HTMLButtonElement>(`table button[aria-label="${label}"]`);

  afterEach(() => http.verify());

  it('mostra o resumo, as ações de cada status e o estornado da cancelada', async () => {
    const { element } = await render();
    expect(element.textContent).toContain('3 campanhas · R$ 33.600 arrecadados no total');
    expect(button(element, 'Pausar Natal Solidário')).not.toBeNull();
    expect(button(element, 'Ativar Mutirão de leitura')).not.toBeNull();
    expect(
      element.querySelector('table a[aria-label="Ver histórico Passeio ao parque"]'),
    ).not.toBeNull();
    expect(element.querySelector('table')?.textContent).toContain('R$ 2.350 estornados');
  });

  it('pausa sem pedir motivo e atualiza a linha', async () => {
    const { fixture, element } = await render();
    button(element, 'Pausar Natal Solidário')!.click();
    const request = http.expectOne('/api/management/campaigns/a/pause');
    expect(request.request.method).toBe('POST');
    request.flush(
      managerCampaign({ id: 'a', title: 'Natal Solidário', status: 'Paused', totalRaised: 33600 }),
    );
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    expect(button(element, 'Retomar Natal Solidário')).not.toBeNull();
    expect(element.textContent).toContain('“Natal Solidário” pausada');
  });

  it('cancelar pede o motivo e manda no corpo', async () => {
    const { fixture, element } = await render();
    button(element, 'Cancelar Natal Solidário')!.click();
    await fixture.whenStable();
    const dialog = element.querySelector('dialog')!;
    expect(dialog.textContent).toContain('serão estornadas automaticamente');

    // Sem motivo, não envia.
    dialog.querySelector<HTMLFormElement>('form')!.requestSubmit();
    await fixture.whenStable();
    expect(dialog.textContent).toContain('Informe o motivo.');
    http.expectNone('/api/management/campaigns/a/cancel');

    const textarea = dialog.querySelector('textarea')!;
    textarea.value = 'Evento adiado';
    textarea.dispatchEvent(new Event('input'));
    dialog.querySelector<HTMLFormElement>('form')!.requestSubmit();
    const request = http.expectOne('/api/management/campaigns/a/cancel');
    expect(request.request.body).toEqual({ reason: 'Evento adiado' });
  });
});
