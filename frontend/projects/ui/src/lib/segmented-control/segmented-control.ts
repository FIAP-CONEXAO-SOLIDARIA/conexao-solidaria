import { Component, computed, input, model } from '@angular/core';

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
}

let nextId = 0;

/**
 * Controle segmentado estilo iOS (ex.: Pix | Cartão, Em andamento | Encerradas).
 *
 * Usa rádios nativos dentro de um `fieldset`: o navegador já cuida das setas do teclado,
 * do foco e do leitor de tela, sem JavaScript extra. Os segmentos têm a mesma largura,
 * e a "pílula" branca desliza até o escolhido com uma mola leve.
 *
 * ```html
 * <cs-segmented-control legend="Forma de pagamento" [options]="metodos" [(value)]="metodo" />
 * ```
 */
@Component({
  selector: 'cs-segmented-control',
  host: { class: 'inline-block' },
  template: `
    <fieldset class="m-0 border-0 p-0">
      <legend class="sr-only">{{ legend() }}</legend>
      <div
        class="bg-secondary relative inline-grid auto-cols-fr grid-flow-col rounded-full p-[3px]"
      >
        @if (selectedIndex() >= 0) {
          <span
            aria-hidden="true"
            class="bg-card absolute inset-y-[3px] start-[3px] rounded-full shadow-[0_1px_3px_rgb(0_0_0/0.08)] transition-transform duration-(--duration-spring) ease-(--ease-spring-bounce)"
            [style.width]="thumbWidth()"
            [style.transform]="'translateX(' + selectedIndex() * 100 + '%)'"
          ></span>
        }
        @for (option of options(); track option.value) {
          <label
            class="has-checked:font-semibold has-focus-visible:outline-ring relative cursor-pointer rounded-full px-[18px] py-2 text-center text-sm font-medium whitespace-nowrap text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          >
            <input
              type="radio"
              class="sr-only"
              [name]="name"
              [value]="option.value"
              [checked]="option.value === value()"
              (change)="value.set(option.value)"
            />
            {{ option.label }}
          </label>
        }
      </div>
    </fieldset>
  `,
})
export class SegmentedControl<T extends string = string> {
  /** Texto lido pelo leitor de tela para o grupo. */
  readonly legend = input.required<string>();
  readonly options = input.required<readonly SegmentedOption<T>[]>();
  readonly value = model<T>();

  protected readonly name = `cs-segmented-${nextId++}`;
  protected readonly selectedIndex = computed(() =>
    this.options().findIndex((option) => option.value === this.value()),
  );
  protected readonly thumbWidth = computed(
    () => `calc((100% - 6px) / ${Math.max(this.options().length, 1)})`,
  );
}
