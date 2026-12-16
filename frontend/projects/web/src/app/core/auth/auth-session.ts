import { Signal } from '@angular/core';

/** Usuário logado, como vem do token (OIDC). */
export interface SessionUser {
  /** `sub` do JWT. */
  id: string;
  name: string;
  roles: readonly ('Doador' | 'GestorONG')[];
}

/**
 * Sessão do usuário. Hoje a implementação é simulada (`MockAuthSession`); quando o Keycloak
 * entrar, uma implementação OIDC (Authorization Code + PKCE) toma o lugar dela sem mudar as telas.
 */
export abstract class AuthSession {
  /** `null` para o visitante. */
  abstract readonly user: Signal<SessionUser | null>;
  /** Token de acesso para o header `Authorization`, ou `null` sem login. */
  abstract readonly accessToken: Signal<string | null>;
  /** Leva o usuário para o login e, depois, de volta para `returnUrl`. */
  abstract signIn(returnUrl: string): void;
  abstract signOut(): void;
}
