import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideCopy, lucideLoaderCircle } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { PixCharge } from '../../../core/models/donations.model';
import { describeCountdown, formatCountdown, remainingMs } from '../utils/pix-countdown';
import { PixQrCode } from './pix-qr-code';

/**
 * Cartão do Pix: status, QR Code, contagem regressiva de 30 minutos, código copia e cola e o passo a
 * passo. Enquanto o gateway ainda não criou a cobrança (`charge` nulo), mostra "Gerando o código".
 */
@Component({
  selector: 'cs-pix-payment',
  imports: [NgIcon, HlmButton, HlmInput, PixQrCode],
  providers: [provideIcons({ lucideLoaderCircle, lucideCopy, lucideCheck })],
  host: { class: 'block' },
  template: `
    <section
      class="bg-card border-border rounded-card flex flex-col items-center border px-6 py-8 md:px-10 md:py-10"
      aria-label="Pagamento com Pix"
    >
      <p class="flex items-center gap-2 text-[17px] font-medium">
        <ng-icon
          name="lucideLoaderCircle"
          size="18"
          class="text-muted-foreground motion-safe:animate-spin"
          aria-hidden="true"
        />
        {{ statusLabel() }}
      </p>

      @if (charge(); as pix) {
        <div
          animate.enter="cs-enter"
          class="border-border mt-8 size-[232px] rounded-card border bg-white p-6 md:size-[284px] md:p-7"
        >
          <cs-pix-qr-code [code]="pix.copyPasteCode" />
        </div>

        <div class="mt-8 text-center">
          @if (expired()) {
            <p class="text-muted-foreground text-[15px]">O prazo para pagar acabou.</p>
          } @else {
            <p class="text-muted-foreground text-[15px]" id="pix-countdown-label">
              O código expira em
            </p>
            <p
              role="timer"
              aria-labelledby="pix-countdown-label"
              class="text-display mt-1 font-bold tabular-nums"
            >
              <span aria-hidden="true">{{ countdown() }}</span>
              <span class="sr-only">{{ countdownText() }}</span>
            </p>
          }
        </div>

        <div class="mt-8 flex w-full gap-3">
          <input
            hlmInput
            readonly
            class="min-w-0 flex-1 font-mono text-sm"
            aria-label="Código Pix copia e cola"
            [value]="pix.copyPasteCode"
            (focus)="selectAll($event)"
          />
          <button hlmBtn variant="secondary" type="button" class="shrink-0" (click)="copy(pix)">
            <ng-icon
              [name]="copied() ? 'lucideCheck' : 'lucideCopy'"
              size="16"
              aria-hidden="true"
            />
            {{ copied() ? 'Copiado' : 'Copiar' }}
          </button>
        </div>
        <p class="sr-only" role="status">{{ copied() ? 'Código Pix copiado.' : '' }}</p>

        <ol
          class="text-muted-foreground mt-8 w-full list-inside list-decimal space-y-2 text-[15px] md:text-[17px]"
        >
          <li>No app do banco, escolha pagar com Pix.</li>
          <li>Escaneie o QR Code ou cole o código.</li>
          <li>Confirme o valor e o recebedor: Esperança Solidária.</li>
        </ol>
      } @else {
        <div
          aria-hidden="true"
          class="bg-secondary mt-8 size-[232px] animate-pulse rounded-card md:size-[284px]"
        ></div>
        <p class="text-muted-foreground mt-8 text-[15px]">Gerando o código Pix…</p>
      }
    </section>
  `,
})
export class PixPayment {
  /** Cobrança criada pelo gateway; `null` enquanto ainda não existe. */
  readonly charge = input.required<PixCharge | null>();

  private readonly now = signal(Date.now());
  protected readonly copied = signal(false);

  private readonly remaining = computed(() => {
    const pix = this.charge();
    return pix ? remainingMs(pix.expiresAt, this.now()) : null;
  });
  protected readonly expired = computed(() => this.remaining() === 0);
  protected readonly countdown = computed(() => formatCountdown(this.remaining() ?? 0));
  /** Para leitor de tela muda só a cada minuto, para não ficar falando a cada segundo. */
  protected readonly countdownText = computed(() => {
    const ms = this.remaining() ?? 0;
    return describeCountdown(ms > 60_000 ? Math.ceil(ms / 60_000) * 60_000 : ms);
  });
  protected readonly statusLabel = computed(() =>
    this.expired() ? 'Prazo encerrado' : 'Aguardando pagamento',
  );

  private copiedTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const tick = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(tick);
      clearTimeout(this.copiedTimer);
    });
  }

  protected async copy(pix: PixCharge): Promise<void> {
    try {
      await navigator.clipboard.writeText(pix.copyPasteCode);
    } catch {
      // Sem acesso à área de transferência: o campo continua selecionável para copiar à mão.
      return;
    }
    this.copied.set(true);
    clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(false), 2500);
  }

  protected selectAll(event: FocusEvent): void {
    (event.target as HTMLInputElement).select();
  }
}
