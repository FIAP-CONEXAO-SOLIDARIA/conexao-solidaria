import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHandHeart } from '@ng-icons/lucide';

/** Marca "Conexão Solidária": ícone de mão com coração + nome. Sem cor de acento. */
@Component({
  selector: 'cs-logo',
  imports: [NgIcon],
  providers: [provideIcons({ lucideHandHeart })],
  host: { class: 'inline-flex items-center gap-2 font-semibold text-[17px] text-foreground' },
  template: `
    <ng-icon name="lucideHandHeart" size="22" aria-hidden="true" />
    @if (showName()) {
      <span class="whitespace-nowrap tracking-tight">Conexão Solidária</span>
    }
  `,
})
export class Logo {
  readonly showName = input(true);
}
