import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmptyState } from '@cs/ui';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthSession } from '../../core/auth/auth-session';

/**
 * Rota `/acesso-negado?voltar=/caminho`: a pessoa está logada, mas a role dela não abre a página
 * (ex.: doador tentando entrar na gestão). Pode trocar de conta e voltar para `voltar`.
 */
@Component({
  selector: 'cs-forbidden',
  imports: [RouterLink, EmptyState, HlmButton],
  template: `
    <div class="mx-auto max-w-xl px-5 py-24">
      <h1 class="sr-only">Acesso negado</h1>
      <cs-empty-state
        icon="alert"
        title="Esta área é da gestão da ONG"
        description="Sua conta não tem permissão para abrir esta página. Entre com uma conta de gestor para continuar."
      >
        <div class="flex flex-wrap justify-center gap-3">
          <button hlmBtn type="button" (click)="switchAccount()">Entrar com outra conta</button>
          <a hlmBtn variant="secondary" routerLink="/">Ver campanhas</a>
        </div>
      </cs-empty-state>
    </div>
  `,
})
export class Forbidden {
  private readonly auth = inject(AuthSession);
  /** Página que a pessoa tentou abrir (query `voltar`). */
  readonly voltar = input<string>();

  protected switchAccount(): void {
    const target = this.voltar();
    this.auth.signOut();
    this.auth.signIn(target?.startsWith('/') && !target.startsWith('//') ? target : '/');
  }
}
