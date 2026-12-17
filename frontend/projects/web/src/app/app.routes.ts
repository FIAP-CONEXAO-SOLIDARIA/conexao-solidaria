import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Conexão Solidária: Painel de Transparência',
    loadComponent: () =>
      import('./features/transparency-panel/transparency-panel').then((m) => m.TransparencyPanel),
  },
  {
    path: 'campanhas/:id',
    title: 'Campanha | Conexão Solidária',
    loadComponent: () =>
      import('./features/campaign-detail/campaign-detail').then((m) => m.CampaignDetail),
  },
  {
    path: 'doacoes/:id/pagamento',
    title: 'Pagamento | Conexão Solidária',
    loadComponent: () =>
      import('./features/donation-payment/donation-payment').then((m) => m.DonationPayment),
  },
  {
    path: 'minhas-doacoes',
    title: 'Minhas doações | Conexão Solidária',
    loadComponent: () => import('./features/my-donations/my-donations').then((m) => m.MyDonations),
  },
  {
    path: 'entrar',
    title: 'Entrar | Conexão Solidária',
    loadComponent: () => import('./features/auth/sign-in/sign-in').then((m) => m.SignIn),
  },
  {
    path: 'sair',
    title: 'Sair | Conexão Solidária',
    loadComponent: () => import('./features/auth/sign-out/sign-out').then((m) => m.SignOut),
  },
  {
    path: '**',
    title: 'Página não encontrada | Conexão Solidária',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
