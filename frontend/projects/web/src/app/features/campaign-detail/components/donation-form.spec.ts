import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { DonationForm } from './donation-form';

describe('DonationForm', () => {
  let http: HttpTestingController;

  function render(needsCpf: boolean) {
    TestBed.configureTestingModule({
      imports: [DonationForm],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(DonationForm);
    fixture.componentRef.setInput('campaignId', 'c1');
    fixture.componentRef.setInput('needsCpf', needsCpf);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const type = (selector: string, value: string) => {
      const input = element.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    const submit = async () => {
      element.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await fixture.whenStable();
    };
    return { fixture, element, type, submit, navigate };
  }

  afterEach(() => http.verify());

  it('começa com R$ 50,00 e troca o valor pelas sugestões', async () => {
    const { fixture, element } = render(false);
    expect(element.querySelector('button[type=submit]')?.textContent).toContain('Doar R$ 50,00');
    element.querySelector<HTMLButtonElement>('button[aria-label="Doar R$ 100"]')!.click();
    await fixture.whenStable();
    expect(element.querySelector('button[type=submit]')?.textContent).toContain('Doar R$ 100,00');
  });

  it('não envia com CPF inválido e mostra o erro no campo', async () => {
    const { element, type, submit } = render(true);
    type('#donor-cpf', '123.456.789-00');
    await submit();
    http.expectNone(() => true);
    expect(element.querySelector('#donor-cpf-help')?.textContent).toContain('CPF inválido');
  });

  it('recusa valor abaixo de R$ 1,00', async () => {
    const { element, type, submit } = render(false);
    type('#donation-amount', '0,50');
    await submit();
    http.expectNone(() => true);
    expect(element.querySelector('#donation-amount-help')?.textContent).toContain(
      'O valor mínimo é R$ 1,00.',
    );
  });

  it('na primeira doação salva o CPF, registra a intenção e vai para o pagamento', async () => {
    const { fixture, type, submit, navigate } = render(true);
    type('#donor-cpf', '529.982.247-25');
    await submit();

    const put = http.expectOne('/api/donors/me');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ cpf: '52998224725' });
    put.flush({ id: 'd1', fullName: 'Maria', email: 'm@x.com', maskedCpf: '***.982.247-**' });
    await fixture.whenStable();

    const post = http.expectOne('/api/donations');
    expect(post.request.body).toEqual({ campaignId: 'c1', amount: 50, paymentMethod: 'Pix' });
    post.flush({ id: 'abc', status: 'Pending' }, { status: 202, statusText: 'Accepted' });
    await fixture.whenStable();

    expect(navigate).toHaveBeenCalledWith(['/doacoes', 'abc', 'pagamento']);
  });

  it('mostra embaixo do CPF o conflito vindo da API', async () => {
    const { fixture, element, type, submit } = render(true);
    type('#donor-cpf', '529.982.247-25');
    await submit();
    http
      .expectOne('/api/donors/me')
      .flush(
        {
          type: 'about:blank',
          title: 'Conflito',
          status: 409,
          detail: 'Este CPF já está ligado a outra conta.',
        },
        { status: 409, statusText: 'Conflict' },
      );
    // O erro do servidor é aplicado quando a ação do submit termina (depois de algumas microtasks).
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    expect(element.querySelector('#donor-cpf-help')?.textContent).toContain(
      'já está ligado a outra conta',
    );
  });
});
