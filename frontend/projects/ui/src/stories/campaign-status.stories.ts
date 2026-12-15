import preview from '../../.storybook/preview';
import { CampaignStatusBadge } from '../lib/status/campaign-status';

const meta = preview.meta({
  title: 'Componentes/Status da campanha',
  component: CampaignStatusBadge,
  tags: ['autodocs'],
  argTypes: {
    status: { control: 'select', options: ['Inactive', 'Active', 'Paused', 'Completed', 'Cancelled'] },
  },
  args: { status: 'Active' },
});

export const Ativa = meta.story({});

/** Vermelho só aqui. */
export const Cancelada = meta.story({ args: { status: 'Cancelled' } });

export const Todos = meta.story({
  render: () => ({
    template: `
      <div class="flex flex-wrap gap-6">
        <cs-campaign-status status="Inactive" />
        <cs-campaign-status status="Active" />
        <cs-campaign-status status="Paused" />
        <cs-campaign-status status="Completed" />
        <cs-campaign-status status="Cancelled" />
      </div>`,
  }),
});
