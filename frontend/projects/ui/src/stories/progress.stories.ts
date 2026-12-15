import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { moduleMetadata } from '@storybook/angular-vite';
import preview from '../../.storybook/preview';

const meta = preview.meta({
  title: 'Componentes/Barra de progresso',
  decorators: [moduleMetadata({ imports: [HlmProgressImports] })],
  args: { value: 88 },
  argTypes: { value: { control: { type: 'range', min: 0, max: 100 } } },
  render: (args) => ({
    props: args,
    template: `
      <hlm-progress class="max-w-[280px]" [value]="value" aria-label="Arrecadado">
        <hlm-progress-indicator />
      </hlm-progress>`,
  }),
});

/** Trilho cinza de 6 px e preenchimento no acento. */
export const Padrao = meta.story({});
