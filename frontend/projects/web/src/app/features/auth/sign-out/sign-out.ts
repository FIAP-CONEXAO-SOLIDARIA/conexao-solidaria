import { Component, inject, OnInit } from '@angular/core';
import { AuthSession } from '../../../core/auth/auth-session';

/** Rota `/sair`: encerra a sessão e volta para o Painel. */
@Component({
  selector: 'cs-sign-out',
  template: `<p class="text-muted-foreground px-5 py-24 text-center" role="status">Saindo…</p>`,
})
export class SignOut implements OnInit {
  private readonly auth = inject(AuthSession);

  ngOnInit(): void {
    this.auth.signOut();
  }
}
