import { Component, signal } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import preview from '../../.storybook/preview';
import { SegmentedControl } from '../lib/segmented-control/segmented-control';

@Component({
  selector: 'cs-motion-doc',
  imports: [HlmButton, HlmProgressImports, SegmentedControl],
  template: `
    <section class="max-w-3xl space-y-10">
      <header>
        <h1 class="text-title-1">Movimento</h1>
        <p class="text-muted-foreground mt-2">
          Resposta imediata ao toque, molas para o que é físico e curva da Apple para entrar e sair.
          Tudo nativo: CSS, <code>animate.enter</code>/<code>animate.leave</code> do Angular e View Transitions.
          Com "reduzir movimento" ligado no sistema, vira só um fade curto.
        </p>
      </header>

      <div>
        <h2 class="text-title-3 mb-3">Toque com mola</h2>
        <p class="text-muted-foreground text-caption mb-3">Afunda no pointer-down (100ms) e volta com bounce leve.</p>
        <button hlmBtn>Doar</button>
      </div>

      <div>
        <h2 class="text-title-3 mb-3">Controle segmentado</h2>
        <p class="text-muted-foreground text-caption mb-3">A pílula desliza até o segmento escolhido.</p>
        <cs-segmented-control legend="Forma de pagamento" [options]="methods" [(value)]="method" />
      </div>

      <div>
        <h2 class="text-title-3 mb-3">Entrar e sair (animate.enter / animate.leave)</h2>
        <button hlmBtn variant="secondary" (click)="shown.set(!shown())">
          {{ shown() ? 'Esconder' : 'Mostrar' }} cards
        </button>
        <div class="mt-4 flex flex-wrap gap-3">
          @if (shown()) {
            @for (item of [0, 1, 2]; track item) {
              <div
                animate.enter="cs-enter"
                animate.leave="cs-leave"
                [style.--cs-stagger]="item"
                class="bg-card border-border grid h-24 w-40 place-items-center rounded-card border text-sm"
              >
                Card {{ item + 1 }}
              </div>
            }
          }
        </div>
      </div>

      <div>
        <h2 class="text-title-3 mb-3">Barra de progresso</h2>
        <p class="text-muted-foreground text-caption mb-3">Enche da esquerda quando aparece.</p>
        <button hlmBtn variant="secondary" (click)="replay()">Repetir</button>
        @if (bar()) {
          <hlm-progress class="mt-4 flex max-w-[280px]" [value]="88" aria-label="Arrecadado: 88% da meta">
            <hlm-progress-indicator />
          </hlm-progress>
        }
      </div>

      <div>
        <h2 class="text-title-3 mb-3">Tokens</h2>
        <ul class="text-sm space-y-1">
          <li><code>--ease-apple</code> cubic-bezier(0.32, 0.72, 0, 1): entrar, sair, painéis</li>
          <li><code>--ease-spring</code> mola sem bounce: cards, deslocamentos</li>
          <li><code>--ease-spring-bounce</code> mola com 2,8% de bounce: só toque físico</li>
          <li><code>--duration-press</code> 100ms · <code>--duration-fast</code> 200ms · <code>--duration-base</code> 350ms · <code>--duration-spring</code> 500ms · <code>--duration-slow</code> 900ms</li>
        </ul>
      </div>
    </section>
  `,
})
class MotionDoc {
  protected readonly methods = [
    { value: 'Pix', label: 'Pix' },
    { value: 'Card', label: 'Cartão' },
  ];
  protected readonly method = signal('Pix');
  protected readonly shown = signal(true);
  protected readonly bar = signal(true);

  protected replay(): void {
    this.bar.set(false);
    setTimeout(() => this.bar.set(true), 50);
  }
}

const meta = preview.meta({
  title: 'Fundamentos/Movimento',
  component: MotionDoc,
});

export const Movimento = meta.story({});
