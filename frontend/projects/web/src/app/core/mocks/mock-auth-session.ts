import { computed, inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthSession, SessionUser } from '../auth/auth-session';
import { MOCK_DONOR, MOCK_TOKEN } from './donors.data';

const STORAGE_KEY = 'cs-mock-session';

/**
 * Login simulado, enquanto o Keycloak não está no ar: "Entrar" loga direto como a doadora
 * de teste e volta para a página de onde veio. A sessão fica no `sessionStorage`.
 */
@Service()
export class MockAuthSession extends AuthSession {
  private readonly router = inject(Router);
  private readonly signedIn = signal(sessionStorage.getItem(STORAGE_KEY) === 'donor');

  readonly user = computed<SessionUser | null>(() =>
    this.signedIn() ? { id: MOCK_DONOR.id, name: MOCK_DONOR.fullName, roles: ['Doador'] } : null,
  );
  readonly accessToken = computed(() => (this.signedIn() ? MOCK_TOKEN : null));

  signIn(returnUrl: string): void {
    sessionStorage.setItem(STORAGE_KEY, 'donor');
    this.signedIn.set(true);
    void this.router.navigateByUrl(returnUrl);
  }

  signOut(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.signedIn.set(false);
    void this.router.navigateByUrl('/');
  }
}
