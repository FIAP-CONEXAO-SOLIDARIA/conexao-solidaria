import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CampaignStatus } from '../status/campaign-status';
import { CampaignCard } from './campaign-card';

async function render(inputs: { status: CampaignStatus; totalRaised: number; financialGoal: number }) {
  const fixture = TestBed.createComponent(CampaignCard);
  fixture.componentRef.setInput('title', 'Natal Solidário');
  fixture.componentRef.setInput('status', inputs.status);
  fixture.componentRef.setInput('totalRaised', inputs.totalRaised);
  fixture.componentRef.setInput('financialGoal', inputs.financialGoal);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('CampaignCard', () => {
  it('mostra valores, percentual e o botão Doar para campanha ativa', async () => {
    const element = await render({ status: 'Active', totalRaised: 44000, financialGoal: 50000 });
    expect(element.textContent).toContain('R$ 44.000');
    expect(element.textContent).toContain('de R$ 50.000');
    expect(element.textContent).toContain('88%');
    const button = element.querySelector('button')!;
    expect(button.textContent?.trim()).toBe('Doar');
    expect(button.disabled).toBe(false);
  });

  it('avisa quando a meta foi superada, sem passar a barra de 100%', async () => {
    const element = await render({ status: 'Active', totalRaised: 33600, financialGoal: 30000 });
    expect(element.textContent).toContain('112%');
    expect(element.textContent).toContain('Meta superada');
    expect(element.querySelector('[role=progressbar]')?.getAttribute('aria-label')).toContain('112%');
  });

  it('campanha pausada continua visível, mas não aceita doação', async () => {
    const element = await render({ status: 'Paused', totalRaised: 16000, financialGoal: 40000 });
    expect(element.textContent).toContain('Pausada');
    const button = element.querySelector('button')!;
    expect(button.textContent?.trim()).toBe('Indisponível');
    expect(button.disabled).toBe(true);
  });

  it('usa vermelho só no status Cancelada', async () => {
    const cancelled = await render({ status: 'Cancelled', totalRaised: 0, financialGoal: 1000 });
    expect(cancelled.querySelector('cs-campaign-status .bg-destructive')).not.toBeNull();
    const active = await render({ status: 'Active', totalRaised: 0, financialGoal: 1000 });
    expect(active.querySelector('cs-campaign-status .bg-destructive')).toBeNull();
  });
});
