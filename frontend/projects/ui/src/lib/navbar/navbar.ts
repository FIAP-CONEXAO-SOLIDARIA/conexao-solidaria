import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMenu } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { Logo } from '../logo/logo';

/**
 * Item do menu. Use `route` para páginas do app e `href` para endereços externos
 * (ex.: páginas do Keycloak). `primary` vira o botão azul (ex.: Cadastrar): no máximo um.
 */
export interface NavLink {
  label: string;
  route?: string;
  href?: string;
  primary?: boolean;
}

export interface NavUser {
  name: string;
}

/**
 * Menu fixo no topo: a única área translúcida da interface (branco neutro com desfoque).
 * No celular (< 768px) os links vão para um painel lateral aberto pelo botão hambúrguer.
 */
@Component({
  selector: 'cs-navbar',
  imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, NgIcon, HlmButton, HlmSheetImports, Logo],
  providers: [provideIcons({ lucideMenu })],
  host: {
    // Cabeçalho do site: o logo e o menu ficam dentro de um landmark (regra "region" do axe).
    role: 'banner',
    class:
      'bg-nav border-border sticky top-0 z-40 block border-b backdrop-blur-xl backdrop-saturate-150',
  },
  template: `
    <div class="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-3.5 md:px-6">
      <div class="flex items-center gap-3">
        <a [routerLink]="homeRoute()" class="rounded-lg" aria-label="Conexão Solidária, página inicial">
          <cs-logo />
        </a>
        @if (badge()) {
          <span class="bg-secondary text-foreground rounded-full px-2.5 py-0.5 text-[13px] font-medium">
            {{ badge() }}
          </span>
        }
      </div>

      <nav aria-label="Principal" class="hidden items-center gap-7 text-sm font-medium md:flex">
        <ng-container *ngTemplateOutlet="linkList; context: { $implicit: false }" />
        @if (user(); as u) {
          <span class="text-muted-foreground flex items-center gap-2.5">
            <span aria-hidden="true" class="bg-secondary text-foreground grid size-[30px] place-items-center rounded-full text-xs font-semibold">
              {{ initials() }}
            </span>
            {{ u.name }}
          </span>
        }
      </nav>

      <hlm-sheet side="right">
        <button hlmSheetTrigger hlmBtn variant="ghost" size="icon" class="-me-2 md:hidden" aria-label="Abrir menu">
          <ng-icon name="lucideMenu" size="24" aria-hidden="true" />
        </button>
        <hlm-sheet-content *hlmSheetPortal="let ctx" closeLabel="Fechar menu">
          <hlm-sheet-header>
            <h2 hlmSheetTitle><cs-logo /></h2>
            @if (user(); as u) {
              <p hlmSheetDescription>Olá, {{ u.name }}</p>
            }
          </hlm-sheet-header>
          <nav aria-label="Principal" animate.enter="cs-enter" class="flex flex-col gap-1 px-4 text-base font-medium">
            <ng-container *ngTemplateOutlet="linkList; context: { $implicit: true }" />
          </nav>
        </hlm-sheet-content>
      </hlm-sheet>
    </div>

    <ng-template #linkList let-mobile>
      @for (link of links(); track link.label) {
        @if (link.primary) {
          @if (link.route) {
            <a hlmBtn [size]="mobile ? 'default' : 'sm'" [class.mt-3]="mobile" [routerLink]="link.route">{{ link.label }}</a>
          } @else {
            <a hlmBtn [size]="mobile ? 'default' : 'sm'" [class.mt-3]="mobile" [href]="link.href">{{ link.label }}</a>
          }
        } @else {
          @if (link.route) {
            <a
              [routerLink]="link.route"
              routerLinkActive="font-semibold"
              ariaCurrentWhenActive="page"
              class="text-foreground hover:text-primary rounded-md"
              [class]="mobile ? 'rounded-xl px-2 py-3 hover:bg-secondary' : ''"
            >{{ link.label }}</a>
          } @else {
            <a
              [href]="link.href"
              class="text-foreground hover:text-primary rounded-md"
              [class]="mobile ? 'rounded-xl px-2 py-3 hover:bg-secondary' : ''"
            >{{ link.label }}</a>
          }
        }
      }
    </ng-template>
  `,
})
export class Navbar {
  readonly links = input<readonly NavLink[]>([]);
  /** Usuário logado (mostra as iniciais). Vazio para o visitante. */
  readonly user = input<NavUser | null>(null);
  readonly homeRoute = input('/');
  /** Selo ao lado do logo para indicar a área (ex.: "Gestão"). */
  readonly badge = input('');

  protected readonly initials = computed(() => {
    const parts = (this.user()?.name ?? '').trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  });
}
