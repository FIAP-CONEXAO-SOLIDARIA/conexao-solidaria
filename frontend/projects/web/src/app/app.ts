import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer, NavLink, Navbar } from '@cs/ui';

@Component({
  selector: 'cs-root',
  imports: [RouterOutlet, Navbar, Footer],
  host: { class: 'flex min-h-dvh flex-col' },
  template: `
    <cs-navbar [links]="links" />
    <main class="flex-1">
      <router-outlet />
    </main>
    <cs-footer [links]="footerLinks" />
  `,
})
export class App {
  // Provisório: Entrar e Cadastrar vão apontar para as páginas do Keycloak.
  protected readonly links: NavLink[] = [
    { label: 'Campanhas', route: '/' },
    { label: 'Entrar', href: '#entrar' },
    { label: 'Cadastrar', href: '#cadastrar', primary: true },
  ];
  protected readonly footerLinks: NavLink[] = [
    { label: 'Como usamos as doações', href: '#como-usamos' },
    { label: 'Prestação de contas', href: '#prestacao-de-contas' },
  ];
}
