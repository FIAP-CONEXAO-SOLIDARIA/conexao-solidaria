import { HlmButton } from '@spartan-ng/helm/button';
import { moduleMetadata } from '@storybook/angular-vite';
import preview from '../../.storybook/preview';
import { EmptyState } from '../lib/empty-state/empty-state';

const meta = preview.meta({
  title: 'Componentes/Estado vazio',
  component: EmptyState,
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [HlmButton] })],
  argTypes: { icon: { control: 'select', options: ['inbox', 'search', 'alert'] } },
  args: {
    title: 'Nenhuma campanha encerrada ainda',
    description: 'Quando uma campanha for concluída ou cancelada, o total final aparece aqui.',
    icon: 'inbox',
  },
  render: (args) => ({
    props: args,
    template: `<cs-empty-state class="max-w-xl" [title]="title" [description]="description" [icon]="icon" />`,
  }),
});

/** Lista sem itens. */
export const SemItens = meta.story({});

/** Erro ao carregar, com a ação de tentar de novo. */
export const Erro = meta.story({
  args: {
    title: 'Não foi possível carregar as campanhas',
    description: 'Verifique sua conexão e tente de novo.',
    icon: 'alert',
  },
  render: (args) => ({
    props: args,
    template: `
      <cs-empty-state class="max-w-xl" [title]="title" [description]="description" [icon]="icon">
        <button hlmBtn variant="secondary" type="button">Tentar de novo</button>
      </cs-empty-state>`,
  }),
});
