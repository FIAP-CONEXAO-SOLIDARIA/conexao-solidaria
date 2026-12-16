import { Component, computed, inject, input, output, signal } from '@angular/core';
import { form, FormField, submit, validate } from '@angular/forms/signals';
import {
  CardExpiryMask,
  CardNumberMask,
  formatBrl,
  isCardExpiryValid,
  isValidCardNumber,
  onlyDigits,
  parseCardExpiry,
} from '@cs/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLock } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { problemDetail } from '../../../core/models/problem-details.model';
import { CardTokenizer } from '../../../core/payments/card-tokenizer';
import { DonationPaymentData } from '../services/donation-payment-data';

interface CardModel {
  number: string;
  holderName: string;
  /** `MM/AA`. */
  expiry: string;
  cvv: string;
}

const EMPTY_CARD: CardModel = { number: '', holderName: '', expiry: '', cvv: '' };

/**
 * Formulário do cartão de crédito. Os dados vão para o gateway (`CardTokenizer`) e a nossa API recebe
 * só o token (`POST /donations/{id}/card-payment`). Depois de enviar, o formulário é limpo.
 */
@Component({
  selector: 'cs-card-payment-form',
  imports: [
    FormField,
    NgIcon,
    HlmButton,
    HlmFieldImports,
    HlmInput,
    CardNumberMask,
    CardExpiryMask,
  ],
  providers: [provideIcons({ lucideLock })],
  host: { class: 'block' },
  template: `
    <form
      novalidate
      class="bg-card border-border rounded-card flex flex-col gap-6 border px-6 py-8 md:px-10 md:py-10"
      aria-label="Dados do cartão"
      (submit)="onSubmit($event)"
    >
      <hlm-field>
        <label hlmFieldLabel for="card-number">Número do cartão</label>
        <input
          hlmInput
          csCardNumberMask
          id="card-number"
          class="tabular-nums"
          [formField]="cardForm.number"
          [forceInvalid]="errors().number !== null"
          [attr.aria-describedby]="errors().number ? 'card-number-error' : null"
        />
        @if (errors().number; as message) {
          <hlm-field-error id="card-number-error" forceShow>{{ message }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <label hlmFieldLabel for="card-holder">Nome impresso no cartão</label>
        <input
          hlmInput
          id="card-holder"
          autocomplete="cc-name"
          autocapitalize="characters"
          [formField]="cardForm.holderName"
          [forceInvalid]="errors().holderName !== null"
          [attr.aria-describedby]="errors().holderName ? 'card-holder-error' : null"
        />
        @if (errors().holderName; as message) {
          <hlm-field-error id="card-holder-error" forceShow>{{ message }}</hlm-field-error>
        }
      </hlm-field>

      <div class="grid grid-cols-2 gap-4">
        <hlm-field>
          <label hlmFieldLabel for="card-expiry">Validade</label>
          <input
            hlmInput
            csCardExpiryMask
            id="card-expiry"
            class="tabular-nums"
            [formField]="cardForm.expiry"
            [forceInvalid]="errors().expiry !== null"
            [attr.aria-describedby]="errors().expiry ? 'card-expiry-error' : null"
          />
          @if (errors().expiry; as message) {
            <hlm-field-error id="card-expiry-error" forceShow>{{ message }}</hlm-field-error>
          }
        </hlm-field>

        <hlm-field>
          <label hlmFieldLabel for="card-cvv">Código de segurança</label>
          <input
            hlmInput
            id="card-cvv"
            class="tabular-nums"
            inputmode="numeric"
            autocomplete="cc-csc"
            placeholder="CVV"
            [formField]="cardForm.cvv"
            [forceInvalid]="errors().cvv !== null"
            [attr.aria-describedby]="errors().cvv ? 'card-cvv-error' : null"
          />
          @if (errors().cvv; as message) {
            <hlm-field-error id="card-cvv-error" forceShow>{{ message }}</hlm-field-error>
          }
        </hlm-field>
      </div>

      @if (submitError(); as message) {
        <p role="alert" class="text-destructive text-sm">{{ message }}</p>
      }

      <div>
        <button hlmBtn type="submit" size="lg" class="w-full" [disabled]="cardForm().submitting()">
          {{ cardForm().submitting() ? 'Enviando…' : 'Pagar ' + amountLabel() }}
        </button>
        <p class="text-muted-foreground mt-3 text-center text-sm">
          <ng-icon
            name="lucideLock"
            size="14"
            class="me-1 inline-block align-[-2px]"
            aria-hidden="true"
          />
          Os dados do cartão vão direto para o gateway de pagamento. Não guardamos o número nem o
          código de segurança.
        </p>
      </div>
    </form>
  `,
})
export class CardPaymentForm {
  private readonly tokenizer = inject(CardTokenizer);
  private readonly paymentData = inject(DonationPaymentData);

  readonly donationId = input.required<string>();
  readonly amount = input.required<number>();
  /** O cartão foi aceito para cobrança (`202`); quem usa volta a consultar a doação. */
  readonly submitted = output<void>();

  protected readonly submitError = signal<string | null>(null);
  protected readonly amountLabel = computed(() => formatBrl(this.amount()));

  private readonly model = signal<CardModel>({ ...EMPTY_CARD });
  protected readonly cardForm = form(this.model, (path) => {
    validate(path.number, ({ value }) => {
      if (!value()) {
        return { kind: 'required', message: 'Informe o número do cartão.' };
      }
      return isValidCardNumber(value())
        ? undefined
        : { kind: 'card', message: 'Número do cartão inválido. Confira os dígitos.' };
    });
    validate(path.holderName, ({ value }) =>
      value().trim().length >= 3
        ? undefined
        : { kind: 'required', message: 'Informe o nome como está no cartão.' },
    );
    validate(path.expiry, ({ value }) => {
      if (!parseCardExpiry(value())) {
        return { kind: 'expiry', message: 'Informe a validade no formato MM/AA.' };
      }
      return isCardExpiryValid(value())
        ? undefined
        : { kind: 'expired', message: 'Este cartão está vencido.' };
    });
    validate(path.cvv, ({ value }) =>
      /^\d{3,4}$/.test(value())
        ? undefined
        : { kind: 'cvv', message: 'Informe os 3 ou 4 dígitos do verso.' },
    );
  });

  protected readonly errors = computed(() => ({
    number: this.visibleError(this.cardForm.number()),
    holderName: this.visibleError(this.cardForm.holderName()),
    expiry: this.visibleError(this.cardForm.expiry()),
    cvv: this.visibleError(this.cardForm.cvv()),
  }));

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitError.set(null);
    void submit(this.cardForm, async () => {
      const card = this.model();
      const expiry = parseCardExpiry(card.expiry);
      try {
        const { token } = await this.tokenizer.tokenize({
          number: onlyDigits(card.number),
          holderName: card.holderName.trim(),
          expiryMonth: expiry?.month ?? 0,
          expiryYear: expiry?.year ?? 0,
          cvv: card.cvv,
        });
        await this.paymentData.payWithCard(this.donationId(), { cardToken: token });
        // Nada do cartão fica na memória da tela depois do envio.
        this.model.set({ ...EMPTY_CARD });
        this.submitted.emit();
      } catch (error) {
        this.submitError.set(
          problemDetail(error, 'Não foi possível enviar o pagamento. Tente de novo.'),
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
