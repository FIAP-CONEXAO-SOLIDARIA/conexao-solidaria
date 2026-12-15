import preview from '../../.storybook/preview';
import { CampaignCard } from '../lib/campaign-card/campaign-card';

const meta = preview.meta({
  title: 'Componentes/Card de campanha',
  component: CampaignCard,
  tags: ['autodocs'],
  argTypes: {
    status: { control: 'select', options: ['Inactive', 'Active', 'Paused', 'Completed', 'Cancelled'] },
  },
  args: {
    title: 'Reforma da brinquedoteca',
    status: 'Active',
    totalRaised: 44000,
    financialGoal: 50000,
    imageUrl: null,
  },
  render: (args) => ({
    props: args,
    template: `
      <cs-campaign-card class="w-[280px]"
        [title]="title" [status]="status" [totalRaised]="totalRaised"
        [financialGoal]="financialGoal" [imageUrl]="imageUrl" [imageAlt]="imageAlt" />`,
  }),
});

/** Sem imagem de capa, aparece a imagem padrão. */
export const Ativa = meta.story({});

export const MetaSuperada = meta.story({
  args: { title: 'Natal Solidário', totalRaised: 33600, financialGoal: 30000 },
});

/** Continua no painel com o total, mas não aceita doação. */
export const Pausada = meta.story({
  args: { title: 'Cestas básicas para famílias', status: 'Paused', totalRaised: 16000, financialGoal: 40000 },
});

/** Faixa horizontal do desktop: cards pequenos de 280 px. No celular, empilhados. */
export const FaixaDoPainel = meta.story({
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `
      <div class="flex flex-col gap-6 p-6 md:flex-row md:overflow-x-auto">
        <cs-campaign-card class="md:w-[280px] md:shrink-0" title="Reforma da brinquedoteca" status="Active" [totalRaised]="44000" [financialGoal]="50000" />
        <cs-campaign-card class="md:w-[280px] md:shrink-0" title="Cestas básicas para famílias" status="Paused" [totalRaised]="16000" [financialGoal]="40000" />
        <cs-campaign-card class="md:w-[280px] md:shrink-0" title="Natal Solidário" status="Active" [totalRaised]="33600" [financialGoal]="30000" />
        <cs-campaign-card class="md:w-[280px] md:shrink-0" title="Aulas de reforço e leitura" status="Active" [totalRaised]="6900" [financialGoal]="30000" />
      </div>`,
  }),
});
