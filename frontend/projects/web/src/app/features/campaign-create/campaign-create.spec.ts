import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { CampaignCreate } from './campaign-create';
import { todayInput } from './utils/campaign-form';

describe('CampaignCreate', () => {
  let http: HttpTestingController;

  async function render() {
    TestBed.configureTestingModule({
      imports: [CampaignCreate],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(CampaignCreate);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  function type(element: HTMLElement, selector: string, value: string) {
    const field = element.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('blur'));
  }

  afterEach(() => http.verify());

  it('mostra os erros e não envia com o formulário vazio', async () => {
    const { fixture, element } = await render();
    element.querySelector<HTMLFormElement>('form')!.requestSubmit();
    await fixture.whenStable();
    const text = element.textContent ?? '';
    expect(text).toContain('Informe o título.');
    expect(text).toContain('A meta precisa ser maior que zero.');
    expect(text).toContain('Informe a data de fim.');
    http.expectNone('/api/management/campaigns');
  });

  it('não aceita data de fim no passado', async () => {
    const { fixture, element } = await render();
    type(element, '#campaign-end', '2020-01-01');
    await fixture.whenStable();
    expect(element.textContent).toContain('A data de fim não pode estar no passado.');
  });

  it('cria a campanha inativa com as datas em UTC e volta para a lista', async () => {
    const { fixture, element } = await render();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    type(element, '#campaign-title', '  Mutirão de leitura 2027 ');
    type(element, '#campaign-description', 'Livros e rodas de leitura.');
    type(element, '#campaign-goal', '1500000');
    type(element, '#campaign-start', '2027-02-01');
    type(element, '#campaign-end', '2027-06-30');
    element.querySelector<HTMLInputElement>('input[type=radio][value=Inactive]')!.click();
    await fixture.whenStable();
    element.querySelector<HTMLFormElement>('form')!.requestSubmit();
    await fixture.whenStable();

    const request = http.expectOne('/api/management/campaigns');
    expect(request.request.body).toEqual({
      title: 'Mutirão de leitura 2027',
      description: 'Livros e rodas de leitura.',
      financialGoal: 15000,
      startDate: '2027-02-01T03:00:00.000Z',
      endDate: '2027-07-01T02:59:59.000Z',
      status: 'Inactive',
      coverImageUrl: null,
    });
    request.flush({ id: 'n1', title: 'Mutirão de leitura 2027', status: 'Inactive' });
    await fixture.whenStable();
    expect(navigate).toHaveBeenCalledWith(['/gestao/campanhas'], {
      state: { created: 'Mutirão de leitura 2027', status: 'Inactive' },
    });
  });

  it('começa com o início em hoje', async () => {
    const { element } = await render();
    expect(element.querySelector<HTMLInputElement>('#campaign-start')!.value).toBe(todayInput());
  });
});
