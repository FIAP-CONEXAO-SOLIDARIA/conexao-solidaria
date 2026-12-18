import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthSession } from './auth-session';

/**
 * Área de gestão (`/gestao/...`), só para a role `GestorONG` (RF1). Sem login, manda para o login e
 * volta; logado com outra role, mostra a página de acesso negado.
 */
export const managerGuard: CanActivateFn = (_route, state) => {
  const user = inject(AuthSession).user();
  const router = inject(Router);
  if (!user) {
    return router.createUrlTree(['/entrar'], { queryParams: { voltar: state.url } });
  }
  return user.roles.includes('GestorONG')
    ? true
    : router.createUrlTree(['/acesso-negado'], { queryParams: { voltar: state.url } });
};
