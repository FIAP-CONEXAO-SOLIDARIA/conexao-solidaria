import { computed, inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthSession, SessionUser } from '../auth/auth-session';
import { MOCK_DONOR, MOCK_TOKEN } from './donors.data';
import { MOCK_MANAGER, MOCK_MANAGER_TOKEN } from './managers.data';

const STORAGE_KEY = 'cs-mock-session';

type MockRole = 'donor' | 'manager';

const USERS: Record<MockRole, SessionUser & { token: string }> = {
  donor: { id: MOCK_DONOR.id, name: MOCK_DONOR.fullName, roles: ['Doador'], token: MOCK_TOKEN },
  manager: {
    id: MOCK_MANAGER.id,
    name: MOCK_MANAGER.fullName,
    roles: ['GestorONG'],
    token: MOCK_MANAGER_TOKEN,
  },
};

/**
 * Login simulado, enquanto o Keycloak não está no ar: "Entrar" loga direto e volta para a página de
 * onde veio. Quem vai para a área de gestão (`/gestao/...`) entra como a gestora de teste; nos
 * outros casos, como a doadora de teste. A sessão fica no `sessionStorage`.
 */
@Service()
export class MockAuthSession extends AuthSession {
  private readonly router = inject(Router);
  private readonly role = signal<MockRole | null>(storedRole());

  readonly user = computed<SessionUser | null>(() => {
    const role = this.role();
    if (!role) {
      return null;
    }
    const { token: _token, ...user } = USERS[role];
    return user;
  });
  readonly accessToken = computed(() => {
    const role = this.role();
    return role ? USERS[role].token : null;
  });

  signIn(returnUrl: string): void {
    const role: MockRole = returnUrl.startsWith('/gestao') ? 'manager' : 'donor';
    sessionStorage.setItem(STORAGE_KEY, role);
    this.role.set(role);
    void this.router.navigateByUrl(returnUrl);
  }

  signOut(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.role.set(null);
    void this.router.navigateByUrl('/');
  }
}

function storedRole(): MockRole | null {
  const value = sessionStorage.getItem(STORAGE_KEY);
  return value === 'donor' || value === 'manager' ? value : null;
}
