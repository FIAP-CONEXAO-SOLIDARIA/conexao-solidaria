import { Component, inject, input, OnInit } from '@angular/core';
import { AuthSession } from '../../../core/auth/auth-session';

/**
 * Rota `/entrar?voltar=/caminho`: manda o usuário para o login (hoje simulado; depois, o Keycloak)
 * e o traz de volta para `voltar`.
 */
@Component({
  selector: 'cs-sign-in',
  template: `<p class="text-muted-foreground px-5 py-24 text-center" role="status">Entrando…</p>`,
})
export class SignIn implements OnInit {
  private readonly auth = inject(AuthSession);
  /** Página para onde voltar depois do login (query `voltar`). */
  readonly voltar = input<string>();

  ngOnInit(): void {
    const target = this.voltar();
    // Só caminhos internos, para o link não virar um redirecionamento para outro site.
    this.auth.signIn(target?.startsWith('/') && !target.startsWith('//') ? target : '/');
  }
}
