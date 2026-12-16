import { Component } from '@angular/core';
import { CampaignCard, CampaignStatus } from '@cs/ui';

interface CampaignPreview {
  title: string;
  status: CampaignStatus;
  totalRaised: number;
  financialGoal: number;
}

/**
 * Página inicial provisória: mostra o design system aplicado enquanto as APIs não existem.
 * Será substituída pelo Painel de Transparência real.
 */
@Component({
  selector: 'cs-home',
  imports: [CampaignCard],
  template: `
    <div class="mx-auto max-w-[1200px] px-5 pt-18 pb-30 md:px-6">
      <h1 animate.enter="cs-enter" class="text-display max-md:text-title-1">Cada real, à vista.</h1>
      <p animate.enter="cs-enter" style="--cs-stagger: 1" class="text-muted-foreground mt-2.5 max-w-xl text-[17px]">
        Acompanhe quanto cada campanha da ONG Esperança Solidária já arrecadou.
      </p>

      <h2 class="cs-reveal text-title-2 mt-16 mb-6">Em andamento</h2>
      <section
        aria-label="Campanhas em andamento"
        class="flex flex-col gap-6 md:snap-x md:snap-mandatory md:flex-row md:overflow-x-auto md:pb-4"
      >
        @for (campaign of campaigns; track campaign.title; let i = $index) {
          <cs-campaign-card
            animate.enter="cs-enter"
            [style.--cs-stagger]="i + 2"
            class="md:w-[280px] md:shrink-0 md:snap-start"
            [title]="campaign.title"
            [status]="campaign.status"
            [totalRaised]="campaign.totalRaised"
            [financialGoal]="campaign.financialGoal"
          />
        }
      </section>
    </div>
  `,
})
export class Home {
  protected readonly campaigns: CampaignPreview[] = [
    { title: 'Reforma da brinquedoteca', status: 'Active', totalRaised: 44000, financialGoal: 50000 },
    { title: 'Cestas básicas para famílias', status: 'Paused', totalRaised: 16000, financialGoal: 40000 },
    { title: 'Natal Solidário', status: 'Active', totalRaised: 33600, financialGoal: 30000 },
    { title: 'Aulas de reforço e leitura', status: 'Active', totalRaised: 6900, financialGoal: 30000 },
  ];
}
