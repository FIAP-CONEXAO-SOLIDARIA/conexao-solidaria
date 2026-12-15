import { HlmButton } from '@spartan-ng/helm/button';
import preview from '../../.storybook/preview';

const meta = preview.meta({
  title: 'Componentes/Botão',
  component: HlmButton,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['default', 'secondary', 'ghost', 'outline', 'link', 'destructive'] },
    size: { control: 'select', options: ['default', 'sm', 'lg'] },
    disabled: { control: 'boolean' },
  },
  args: { variant: 'default', size: 'default', disabled: false },
  render: (args) => ({
    props: args,
    template: `<button hlmBtn [variant]="variant" [size]="size" [disabled]="disabled">Doar</button>`,
  }),
});

/** Ação principal da tela (Doar, Cadastrar, Salvar): o único azul. Pílula de 44 px. */
export const Principal = meta.story({});

/** Ações de apoio (Cancelar, Voltar): cinza, sem cor. */
export const Secundario = meta.story({ args: { variant: 'secondary' } });

/** Ação discreta dentro de listas e menus. */
export const Texto = meta.story({ args: { variant: 'ghost' } });

/** Desabilitado fica cinza (sem azul apagado). */
export const Desabilitado = meta.story({ args: { disabled: true } });

export const Pequeno = meta.story({ args: { size: 'sm' } });

export const Todos = meta.story({
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <button hlmBtn>Doar</button>
        <button hlmBtn variant="secondary">Cancelar</button>
        <button hlmBtn variant="ghost">Ver detalhes</button>
        <button hlmBtn size="sm">Doar</button>
        <button hlmBtn disabled>Indisponível</button>
      </div>`,
  }),
});
