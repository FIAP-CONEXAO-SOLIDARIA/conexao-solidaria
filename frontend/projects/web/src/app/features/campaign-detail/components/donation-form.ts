import { Component, computed, inject, input, output, signal } from '@angular/core';
import { form, FormField, submit, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  CpfMask,
  formatBrl,
  formatMoneyInput,
  isValidCpf,
  MoneyMask,
  onlyDigits,
  parseMoneyInput,
  SegmentedControl,
  SegmentedOption,
} from '@cs/ui';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { PaymentMethod } from '../../../core/models/donations.model';
import { httpStatus, problemDetail } from '../../../core/models/problem-details.model';
import { DonationCheckout } from '../services/donation-checkout';

const MIN_AMOUNT = 1;
const SUGGESTED_AMOUNTS = [20, 50, 100, 200] as const;

interface DonationModel {
  /** Texto do campo com máscara (`50,00`). */
  amount: string;
  /** Texto do campo com máscara (`000.000.000-00`); só usado na primeira doação. */
  cpf: string;
}

/**
 * Formulário de doação: valor (com sugestões), Pix ou Cartão e, na primeira doação, o CPF.
 * Ao enviar: informa o CPF se preciso (`PUT /donors/me`), registra a intenção (`POST /donations`)
 * e leva para a tela de pagamento.
 */
@Component({
  selector: 'cs-donation-form',
  imports: [FormField, HlmButton, HlmFieldImports, HlmInput, MoneyMask, CpfMask, SegmentedControl],
  host: { class: 'block' },
  template: `
    <form novalidate class="flex flex-col gap-6" (submit)="onSubmit($event)">
      <hlm-field>
        <label hlmFieldLabel for="donation-amount">Valor</label>
        <div class="relative">
          <span
            aria-hidden="true"
            class="text-muted-foreground pointer-events-none absolute start-4 top-1/2 -translate-y-1/2"
            >R$</span
          >
          <input
            hlmInput
            csMoneyMask
            id="donation-amount"
            class="ps-11 text-[17px] font-semibold tabular-nums"
            [formField]="donationForm.amount"
            [forceInvalid]="amountError() !== null"
            aria-describedby="donation-amount-help"
          />
        </div>
        <div role="group" aria-label="Valores sugeridos" class="grid grid-cols-4 gap-2">
          @for (value of suggestedAmounts; track value) {
            <button
              type="button"
              class="border-border bg-card hover:border-foreground aria-pressed:border-foreground aria-pressed:ring-foreground h-11 rounded-field border text-[15px] font-medium tabular-nums transition-colors aria-pressed:ring-1 focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
              [attr.aria-pressed]="amountValue() === value"
              [attr.aria-label]="'Doar R$ ' + value"
              (click)="pickAmount(value)"
            >
              {{ value }}
            </button>
          }
        </div>
        @if (amountError(); as message) {
          <hlm-field-error id="donation-amount-help" forceShow>{{ message }}</hlm-field-error>
        } @else {
          <p hlmFieldDescription id="donation-amount-help">Valor mínimo de R$ 1,00.</p>
        }
      </hlm-field>

      <div>
        <p aria-hidden="true" class="mb-2 text-sm font-medium">Forma de pagamento</p>
        <cs-segmented-control
          legend="Forma de pagamento"
          [options]="paymentOptions"
          [(value)]="paymentMethod"
        />
        <p class="text-muted-foreground mt-2 text-sm">{{ paymentHint() }}</p>
      </div>

      @if (needsCpf()) {
        <hlm-field>
          <label hlmFieldLabel for="donor-cpf">CPF</label>
          <input
            hlmInput
            csCpfMask
            id="donor-cpf"
            autocomplete="off"
            [formField]="donationForm.cpf"
            [forceInvalid]="cpfError() !== null"
            aria-describedby="donor-cpf-help"
          />
          @if (cpfError(); as message) {
            <hlm-field-error id="donor-cpf-help" forceShow>{{ message }}</hlm-field-error>
          } @else {
            <p hlmFieldDescription id="donor-cpf-help">
              Precisamos do seu CPF uma única vez para registrar a doação. Depois ele não pode ser
              alterado.
            </p>
          }
        </hlm-field>
      }

      @if (submitError(); as message) {
        <p role="alert" class="text-destructive text-sm">{{ message }}</p>
      }

      <div>
        <button
          hlmBtn
          type="submit"
          size="lg"
          class="w-full"
          [disabled]="donationForm().submitting()"
        >
          {{ donationForm().submitting() ? 'Enviando…' : submitLabel() }}
        </button>
        <p class="text-muted-foreground mt-3 text-center text-sm">
          A doação só entra no total depois que o pagamento é aprovado.
        </p>
      </div>
    </form>
  `,
})
export class DonationForm {
  private readonly checkout = inject(DonationCheckout);
  private readonly router = inject(Router);

  readonly campaignId = input.required<string>();
  /** Primeira doação: o perfil ainda não tem CPF. */
  readonly needsCpf = input(false);
  /** O CPF foi salvo; quem usa recarrega o perfil para não pedir de novo. */
  readonly cpfProvided = output<void>();

  protected readonly suggestedAmounts = SUGGESTED_AMOUNTS;
  protected readonly paymentOptions: SegmentedOption<PaymentMethod>[] = [
    { value: 'Pix', label: 'Pix' },
    { value: 'Card', label: 'Cartão' },
  ];
  protected readonly paymentMethod = signal<PaymentMethod>('Pix');
  protected readonly submitError = signal<string | null>(null);

  private readonly model = signal<DonationModel>({ amount: '50,00', cpf: '' });
  protected readonly donationForm = form(this.model, (path) => {
    validate(path.amount, ({ value }) => {
      const amount = parseMoneyInput(value());
      if (amount === null) {
        return { kind: 'required', message: 'Informe o valor da doação.' };
      }
      return amount < MIN_AMOUNT
        ? { kind: 'min', message: 'O valor mínimo é R$ 1,00.' }
        : undefined;
    });
    validate(path.cpf, ({ value }) => {
      if (!this.needsCpf()) {
        return undefined;
      }
      if (!value()) {
        return { kind: 'required', message: 'Informe o seu CPF.' };
      }
      return isValidCpf(value())
        ? undefined
        : { kind: 'cpf', message: 'CPF inválido. Confira os números digitados.' };
    });
  });

  protected readonly amountValue = computed(() => parseMoneyInput(this.model().amount));
  protected readonly submitLabel = computed(() => {
    const amount = this.amountValue();
    return amount && amount >= MIN_AMOUNT ? `Doar ${formatBrl(amount)}` : 'Doar';
  });
  protected readonly paymentHint = computed(() =>
    this.paymentMethod() === 'Pix'
      ? 'Pix: QR Code e copia e cola, com confirmação na hora.'
      : 'Cartão de crédito: os dados do cartão são pedidos na próxima etapa.',
  );
  protected readonly amountError = computed(() => this.visibleError(this.donationForm.amount()));
  protected readonly cpfError = computed(() => this.visibleError(this.donationForm.cpf()));

  protected pickAmount(value: number): void {
    this.model.update((model) => ({ ...model, amount: formatMoneyInput(String(value * 100)) }));
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitError.set(null);
    void submit(this.donationForm, async (fields) => {
      const { amount, cpf } = this.model();
      try {
        if (this.needsCpf()) {
          await this.checkout.provideCpf({ cpf: onlyDigits(cpf) });
          this.cpfProvided.emit();
        }
      } catch (error) {
        // 400 e 409 dizem respeito ao CPF: a mensagem aparece embaixo do campo.
        const status = httpStatus(error);
        if (status === 400 || status === 409) {
          return {
            kind: 'server',
            message: problemDetail(error, 'Não foi possível salvar o CPF.'),
            fieldTree: fields.cpf,
          };
        }
        this.submitError.set(problemDetail(error, 'Não foi possível salvar o CPF. Tente de novo.'));
        return undefined;
      }

      try {
        const accepted = await this.checkout.registerIntent({
          campaignId: this.campaignId(),
          amount: parseMoneyInput(amount) ?? 0,
          paymentMethod: this.paymentMethod(),
        });
        await this.router.navigate(['/doacoes', accepted.id, 'pagamento']);
      } catch (error) {
        this.submitError.set(
          problemDetail(error, 'Não foi possível registrar a doação. Tente de novo.'),
        );
      }
      return undefined;
    });
  }

  /** Erro do campo, só depois que a pessoa mexeu nele ou tentou enviar. */
  private visibleError(state: {
    touched(): boolean;
    errors(): readonly { message?: string }[];
  }): string | null {
    return state.touched() ? (state.errors()[0]?.message ?? null) : null;
  }
}
