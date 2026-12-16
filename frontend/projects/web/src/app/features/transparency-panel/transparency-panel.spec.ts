import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TransparencyPanelSummary } from '../../core/models/campaigns.model';
import { mockCampaigns } from '../../core/mocks/campaigns.data';
import { TransparencyPanel } from './transparency-panel';

const ongoing = mockCampaigns.filter((c) => c.status === 'Active' || c.status === 'Paused');
const closed = mockCampaigns.filter((c) => c.status === 'Completed' || c.status === 'Cancelled');
const summary: TransparencyPanelSummary = {
  totalRaised: 184320,
  donationsCount: 1248,
  ongoingCampaigns: 6,
};

describe('TransparencyPanel', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TransparencyPanel],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function render() {
    const fixture = TestBed.createComponent(TransparencyPanel);
    TestBed.tick();
    http.expectOne('/api/campaigns/transparency-panel/summary').flush(summary);
    http.expectOne('/api/campaigns/transparency-panel?scope=ongoing').flush(ongoing);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('mostra os números, o destaque e a faixa sem repetir o destaque', async () => {
    const { element } = await render();
    expect(element.querySelector('cs-panel-hero')?.textContent).toContain('1.248');
    expect(element.querySelector('cs-featured-campaign h2')?.textContent).toContain(
      'Material escolar para 2027',
    );
    const cards = element.querySelectorAll('cs-campaign-card');
    expect(cards.length).toBe(ongoing.length - 1);
  });

  it('carrega as encerradas só quando o filtro muda', async () => {
    const { fixture, element } = await render();
    http.expectNone('/api/campaigns/transparency-panel?scope=closed');

    const closedRadio = element.querySelector<HTMLInputElement>('input[value="closed"]')!;
    closedRadio.click();
    TestBed.tick();
    http.expectOne('/api/campaigns/transparency-panel?scope=closed').flush(closed);
    await fixture.whenStable();

    const list = element.querySelector('cs-closed-campaign-list')?.textContent ?? '';
    expect(list).toContain('meta atingida');
    expect(list).toContain('Todas as doações foram estornadas aos doadores.');
  });

  it('mostra o erro com a opção de tentar de novo', async () => {
    const fixture = TestBed.createComponent(TransparencyPanel);
    TestBed.tick();
    http.expectOne('/api/campaigns/transparency-panel/summary').flush(summary);
    http
      .expectOne('/api/campaigns/transparency-panel?scope=ongoing')
      .flush(null, { status: 500, statusText: 'Erro' });
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Tentar de novo');
  });

  afterEach(() => http.verify());
});
