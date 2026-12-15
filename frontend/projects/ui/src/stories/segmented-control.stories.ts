import preview from '../../.storybook/preview';
import { SegmentedControl } from '../lib/segmented-control/segmented-control';

const meta = preview.meta({
  title: 'Componentes/Controle segmentado',
  component: SegmentedControl,
  tags: ['autodocs'],
});

export const FormaDePagamento = meta.story({
  args: {
    legend: 'Forma de pagamento',
    options: [
      { value: 'Pix', label: 'Pix' },
      { value: 'Card', label: 'Cartão' },
    ],
    value: 'Pix',
  },
});

export const FiltroDoPainel = meta.story({
  args: {
    legend: 'Filtrar campanhas',
    options: [
      { value: 'open', label: 'Em andamento' },
      { value: 'closed', label: 'Encerradas' },
    ],
    value: 'open',
  },
});
