import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideInbox, lucideSearch } from '@ng-icons/lucide';

/** Ícones disponíveis para o estado vazio: sem itens, busca sem resultado ou erro ao carregar. */
export type EmptyStateIcon = 'inbox' | 'search' | 'alert';

const ICON_NAME: Record<EmptyStateIcon, string> = {
  inbox: 'lucideInbox',
  search: 'lucideSearch',
  alert: 'lucideCircleAlert',
};

/**
 * Estado vazio (ou de erro) de uma lista: ícone cinza, título, explicação curta e uma ação opcional,
 * projetada no conteúdo (ex.: botão "Tentar de novo").
 *
 * ```html
 * <cs-empty-state title="Nenhuma campanha encerrada" description="…">
 *   <button hlmBtn variant="secondary">Ver em andamento</button>
 * </cs-empty-state>
 * ```
 */
@Component({
  selector: 'cs-empty-state',
  imports: [NgIcon],
  providers: [provideIcons({ lucideInbox, lucideSearch, lucideCircleAlert })],
  host: {
    class:
      'bg-card border-border flex flex-col items-center rounded-card border px-6 py-14 text-center',
  },
  template: `
    <span
      class="bg-secondary text-muted-foreground flex size-14 items-center justify-center rounded-full"
    >
      <ng-icon [name]="iconName()" size="26" aria-hidden="true" />
    </span>
    <p class="text-title-3 mt-4">{{ title() }}</p>
    @if (description()) {
      <p class="text-muted-foreground mt-1.5 max-w-sm text-[15px]">{{ description() }}</p>
    }
    <div class="mt-5 empty:hidden"><ng-content /></div>
  `,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly description = input('');
  readonly icon = input<EmptyStateIcon>('inbox');

  protected iconName(): string {
    return ICON_NAME[this.icon()];
  }
}
