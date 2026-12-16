import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmptyState } from '@cs/ui';
import { HlmButton } from '@spartan-ng/helm/button';

/** Página para endereços que não existem (e, por enquanto, para as telas que ainda serão feitas). */
@Component({
  selector: 'cs-not-found',
  imports: [RouterLink, EmptyState, HlmButton],
  template: `
    <div class="mx-auto max-w-xl px-5 py-24">
      <h1 class="sr-only">Página não encontrada</h1>
      <cs-empty-state
        icon="search"
        title="Página não encontrada"
        description="O endereço pode ter mudado ou esta página ainda não está pronta."
      >
        <a hlmBtn routerLink="/">Ver campanhas</a>
      </cs-empty-state>
    </div>
  `,
})
export class NotFound {}
