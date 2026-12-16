import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Conexão Solidária: Painel de Transparência',
    loadComponent: () =>
      import('./features/transparency-panel/transparency-panel').then((m) => m.TransparencyPanel),
  },
  {
    path: '**',
    title: 'Página não encontrada | Conexão Solidária',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
