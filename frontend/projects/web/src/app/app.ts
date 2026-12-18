import { Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer, NavLink, Navbar, NavUser } from '@cs/ui';
import { AuthSession } from './core/auth/auth-session';

const VISITOR_LINKS: NavLink[] = [
  { label: 'Campanhas', route: '/' },
  { label: 'Entrar', route: '/entrar' },
  // Provisório: o cadastro vai ser a página do Keycloak; com o login simulado, cai no mesmo "Entrar".
  { label: 'Cadastrar', route: '/entrar', primary: true },
];

const DONOR_LINKS: NavLink[] = [
  { label: 'Campanhas', route: '/' },
  { label: 'Minhas doações', route: '/minhas-doacoes' },
  { label: 'Sair', route: '/sair' },
];

const MANAGER_LINKS: NavLink[] = [
  { label: 'Campanhas', route: '/gestao/campanhas' },
  { label: 'Painel público', route: '/' },
  { label: 'Sair', route: '/sair' },
];

@Component({
  selector: 'cs-root',
  imports: [RouterOutlet, Navbar, Footer],
  host: { class: 'flex min-h-dvh flex-col' },
  template: `
    <cs-navbar
      [links]="links()"
      [user]="navUser()"
      [badge]="isManager() ? 'Gestão' : ''"
      [homeRoute]="isManager() ? '/gestao/campanhas' : '/'"
    />
    <main class="flex-1">
      <router-outlet />
    </main>
    <cs-footer [links]="footerLinks" />
  `,
})
export class App {
  private readonly auth = inject(AuthSession);

  protected readonly isManager = computed(
    () => this.auth.user()?.roles.includes('GestorONG') ?? false,
  );
  protected readonly links = computed(() => {
    if (this.isManager()) {
      return MANAGER_LINKS;
    }
    return this.auth.user() ? DONOR_LINKS : VISITOR_LINKS;
  });
  protected readonly navUser = computed<NavUser | null>(() => {
    const user = this.auth.user();
    return user ? { name: user.name } : null;
  });
  protected readonly footerLinks: NavLink[] = [
    { label: 'Como usamos as doações', href: '#como-usamos' },
    { label: 'Prestação de contas', href: '#prestacao-de-contas' },
    // Entrada da equipe da ONG (o guard pede o login de gestor).
    { label: 'Área da ONG', route: '/gestao/campanhas' },
  ];
}
