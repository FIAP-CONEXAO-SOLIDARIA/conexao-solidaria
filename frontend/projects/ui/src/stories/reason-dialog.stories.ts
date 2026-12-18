import { HlmButton } from '@spartan-ng/helm/button';
import { moduleMetadata } from '@storybook/angular-vite';
import preview from '../../.storybook/preview';
import { ReasonDialog } from '../lib/reason-dialog/reason-dialog';

const meta = preview.meta({
  title: 'Componentes/Modal com motivo',
  component: ReasonDialog,
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [HlmButton] })],
  args: {
    heading: 'Concluir “Natal Solidário”',
    description:
      'A campanha deixa de aceitar doações e passa para as encerradas do painel, com o total final.',
    confirmLabel: 'Concluir campanha',
    destructive: false,
    busy: false,
    serverError: null,
  },
  render: (args) => ({
    props: { ...args, open: true },
    template: `
      <button hlmBtn variant="secondary" type="button" (click)="open = true">Abrir</button>
      <cs-reason-dialog [(open)]="open" [heading]="heading" [description]="description"
        [confirmLabel]="confirmLabel" [destructive]="destructive" [busy]="busy"
        [serverError]="serverError" />`,
  }),
});

/** Concluir: pede o motivo, que vai para o histórico. */
export const Concluir = meta.story({});

/** Cancelar não tem volta e estorna as doações pagas: botão vermelho. */
export const Cancelar = meta.story({
  args: {
    heading: 'Cancelar “Passeio ao parque”',
    description:
      'As doações pagas (R$ 2.350) serão estornadas automaticamente aos doadores. Esta ação não pode ser desfeita.',
    confirmLabel: 'Cancelar campanha',
    destructive: true,
  },
});

/** Erro devolvido pela API (ex.: 409 quando o status mudou). */
export const ErroDaApi = meta.story({
  args: { serverError: 'O status da campanha mudou. Atualize a lista e tente de novo.' },
});
