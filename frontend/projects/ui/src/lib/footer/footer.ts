import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavLink } from '../navbar/navbar';

/** Rodapé simples: nome da ONG à esquerda, links de transparência à direita. */
@Component({
  selector: 'cs-footer',
  imports: [RouterLink],
  host: { role: 'contentinfo', class: 'border-border block border-t' },
  template: `
    <div
      class="text-muted-foreground mx-auto flex max-w-[1200px] flex-col gap-4 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between md:px-6"
    >
      <span>{{ organization() }}</span>
      @if (links().length) {
        <nav aria-label="Rodapé" class="flex flex-wrap gap-x-6 gap-y-2">
          @for (link of links(); track link.label) {
            @if (link.route) {
              <a [routerLink]="link.route" class="text-muted-foreground hover:text-foreground rounded-md">{{ link.label }}</a>
            } @else {
              <a [href]="link.href" class="text-muted-foreground hover:text-foreground rounded-md">{{ link.label }}</a>
            }
          }
        </nav>
      }
    </div>
  `,
})
export class Footer {
  readonly organization = input('ONG Esperança Solidária');
  readonly links = input<readonly NavLink[]>([]);
}
