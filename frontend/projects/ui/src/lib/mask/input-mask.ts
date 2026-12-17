import { Directive, ElementRef, inject } from '@angular/core';
import { formatCardExpiry, formatCardNumber } from '../format/card';
import { formatCpf } from '../format/cpf';
import { formatMoneyInput } from '../format/money';

/**
 * Base das máscaras: reformata o texto a cada digitação e, se mudou, dispara um novo `input`
 * para que o formulário (Signal Forms ou Reactive Forms) receba o valor já formatado.
 * O segundo disparo não muda nada, então não entra em loop.
 */
abstract class InputMask {
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

  protected abstract format(value: string): string;

  protected onInput(): void {
    const formatted = this.format(this.element.value);
    if (formatted !== this.element.value) {
      this.element.value = formatted;
      this.element.setSelectionRange(formatted.length, formatted.length);
      this.element.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
}

/**
 * Máscara de CPF (`000.000.000-00`). Valide com `isValidCpf`.
 *
 * ```html
 * <input hlmInput csCpfMask id="cpf" />
 * ```
 */
@Directive({
  selector: 'input[csCpfMask]',
  host: {
    inputmode: 'numeric',
    autocomplete: 'off',
    maxlength: '14',
    placeholder: '000.000.000-00',
    '(input)': 'onInput()',
  },
})
export class CpfMask extends InputMask {
  protected format(value: string): string {
    return formatCpf(value);
  }
}

/**
 * Máscara de valor em reais (`1.234,56`); os dígitos entram pela direita.
 * Converta para número com `parseMoneyInput`. Coloque o "R$" como prefixo visual fora do campo.
 *
 * ```html
 * <input hlmInput csMoneyMask id="valor" />
 * ```
 */
@Directive({
  selector: 'input[csMoneyMask]',
  host: {
    inputmode: 'numeric',
    autocomplete: 'off',
    placeholder: '0,00',
    '(input)': 'onInput()',
  },
})
export class MoneyMask extends InputMask {
  protected format(value: string): string {
    return formatMoneyInput(value);
  }
}

/**
 * Máscara do número do cartão (`0000 0000 0000 0000`). Valide com `isValidCardNumber`.
 *
 * ```html
 * <input hlmInput csCardNumberMask id="numero" />
 * ```
 */
@Directive({
  selector: 'input[csCardNumberMask]',
  host: {
    inputmode: 'numeric',
    autocomplete: 'cc-number',
    maxlength: '23',
    placeholder: '0000 0000 0000 0000',
    '(input)': 'onInput()',
  },
})
export class CardNumberMask extends InputMask {
  protected format(value: string): string {
    return formatCardNumber(value);
  }
}

/**
 * Máscara da validade do cartão (`MM/AA`). Converta com `parseCardExpiry`.
 *
 * ```html
 * <input hlmInput csCardExpiryMask id="validade" />
 * ```
 */
@Directive({
  selector: 'input[csCardExpiryMask]',
  host: {
    inputmode: 'numeric',
    autocomplete: 'cc-exp',
    maxlength: '5',
    placeholder: 'MM/AA',
    '(input)': 'onInput()',
  },
})
export class CardExpiryMask extends InputMask {
  protected format(value: string): string {
    return formatCardExpiry(value);
  }
}
