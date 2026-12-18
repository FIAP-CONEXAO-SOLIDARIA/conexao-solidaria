import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';

/** Tamanho máximo do motivo (o mesmo que o backend aceita). */
export const REASON_MAX_LENGTH = 500;

let nextId = 0;

/**
 * Janela modal que pede um motivo antes de confirmar uma ação (ex.: concluir ou cancelar campanha).
 * Usa o `<dialog>` nativo: prende o foco, fecha com Esc e devolve o foco a quem abriu.
 *
 * ```html
 * <cs-reason-dialog [(open)]="open" heading="Cancelar campanha" confirmLabel="Cancelar campanha"
 *   destructive (confirmed)="cancel($event)" />
 * ```
 */
@Component({
  selector: 'cs-reason-dialog',
  imports: [HlmButton, HlmFieldImports, HlmInput],
  template: `
    <dialog
      #dialog
      class="bg-card text-foreground rounded-card m-auto w-[min(calc(100%-2.5rem),480px)] p-0 shadow-xl backdrop:bg-black/40"
      [attr.aria-labelledby]="id + '-title'"
      [attr.aria-describedby]="description() ? id + '-description' : null"
      (close)="open.set(false)"
    >
      <form novalidate class="flex flex-col gap-5 p-6" (submit)="submit($event)">
        <div>
          <h2 [id]="id + '-title'" class="text-title-3">{{ heading() }}</h2>
          @if (description()) {
            <p [id]="id + '-description'" class="text-muted-foreground mt-1.5 text-[15px]">
              {{ description() }}
            </p>
          }
        </div>

        <hlm-field>
          <label hlmFieldLabel [for]="id + '-reason'">Motivo</label>
          <textarea
            hlmInput
            [id]="id + '-reason'"
            rows="4"
            class="h-auto min-h-28 resize-y py-2.5"
            [maxLength]="maxLength"
            [value]="reason()"
            [forceInvalid]="error() !== null"
            [attr.aria-describedby]="id + '-help'"
            (input)="reason.set($any($event.target).value)"
          ></textarea>
          @if (error(); as message) {
            <hlm-field-error [id]="id + '-help'" forceShow>{{ message }}</hlm-field-error>
          } @else {
            <p hlmFieldDescription [id]="id + '-help'">
              Fica registrado no histórico da campanha. {{ reason().length }}/{{ maxLength }}
            </p>
          }
        </hlm-field>

        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button hlmBtn variant="secondary" type="button" (click)="open.set(false)">Voltar</button>
          <!-- Vermelho sólido com texto branco: o "destructive" do Spartan (fundo claro) não tem contraste AA. -->
          <button
            hlmBtn
            type="submit"
            [class]="destructive() ? 'bg-destructive hover:bg-destructive/90 text-white' : ''"
            [disabled]="busy()"
          >
            {{ busy() ? 'Enviando…' : confirmLabel() }}
          </button>
        </div>
      </form>
    </dialog>
  `,
})
export class ReasonDialog {
  /** Abre e fecha a janela (Esc e "Voltar" também fecham). */
  readonly open = model(false);
  readonly heading = input.required<string>();
  readonly description = input('');
  readonly confirmLabel = input.required<string>();
  /** Ação que não tem volta (ex.: cancelar): o botão de confirmar fica vermelho. */
  readonly destructive = input(false);
  /** Enquanto a ação é enviada. */
  readonly busy = input(false);
  /** Erro devolvido pela API (ex.: 409), mostrado embaixo do campo. */
  readonly serverError = input<string | null>(null);
  /** Motivo digitado, já sem espaços nas pontas. */
  readonly confirmed = output<string>();

  protected readonly id = `cs-reason-dialog-${nextId++}`;
  protected readonly maxLength = REASON_MAX_LENGTH;
  protected readonly reason = signal('');
  private readonly submitted = signal(false);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly error = computed(() => {
    if (this.submitted() && !this.reason().trim()) {
      return 'Informe o motivo.';
    }
    return this.serverError();
  });

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.open() && !element.open) {
        untracked(() => {
          this.reason.set('');
          this.submitted.set(false);
        });
        element.showModal();
      } else if (!this.open() && element.open) {
        element.close();
      }
    });
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    const reason = this.reason().trim();
    if (reason && !this.busy()) {
      this.confirmed.emit(reason);
    }
  }
}
