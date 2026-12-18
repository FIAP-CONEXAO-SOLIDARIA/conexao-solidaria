import preview from '../../.storybook/preview';
import { DonationStatusBadge } from '../lib/status/donation-status';

const meta = preview.meta({
  title: 'Componentes/Status da doação',
  component: DonationStatusBadge,
  tags: ['autodocs'],
  argTypes: {
    status: {
      control: 'select',
      options: ['Pending', 'Received', 'Declined', 'Rejected', 'Refunded'],
    },
  },
  args: { status: 'Received' },
});

export const Recebida = meta.story({});

export const Todos = meta.story({
  render: () => ({
    template: `
      <div class="flex flex-wrap gap-6">
        <cs-donation-status status="Pending" />
        <cs-donation-status status="Received" />
        <cs-donation-status status="Declined" />
        <cs-donation-status status="Rejected" />
        <cs-donation-status status="Refunded" />
      </div>`,
  }),
});
