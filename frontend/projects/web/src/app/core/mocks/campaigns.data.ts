import { TransparencyPanelCampaign } from '../models/campaigns.model';

/*
 * "Banco" em memória dos mocks de Campaigns. Os textos e valores seguem o protótipo aprovado (v3.2).
 * As fotos são as do Google Stitch (precisam de internet); sem foto, o card mostra a imagem padrão.
 */

const photo = {
  reading:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB1EvIeTLuF3zQLRFY3ANGW638MbZILI2H9iOcUZad8j06PjFPTPLcbDvqcppUPM0s24HcusRj8qEfI8SlKWMqRzrXg9nRNazrDZw8bBogGF-oAscbOFE9XQio-IQtN1UdEGIhhb4eKibSuQaAzTU3Plx0M5dhuMIqRqkizbo6zuRy9PYP6SsJqHKsd-f79gUyZadRVqlIzSHW88CQZ9bAdhjnB9CHT_Diq-3LLVpqjZ-1umSEO204dhQZxe5iY1Cg',
  playroom:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCqSVJUyqJ5wStItGNNpMgXJ1cSNwsxEI1y5o1-RYSxNZTbbII7yl6MTXkdK4D047VoVcFIFlyfDO6rGyAg8raoIYjtFTsgtLOOy1SXiHvTkY72KqhNHwKHJPAysK6Urd60Sn0yhg5zcTuRFT88ZUARSZeM_FBBeMVtdt6hale1NohlSEsB7K0xYosci9UD0VJedH5JhZejsalhm7BL5v2WM0szX7OYNBQRqJHrukDxV6zKRf-iVB_sJcXLbYCCXyo',
  groceries:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuD1f_IFPimsFHKD8M6qB4SjfxtjGM513JrqHZprZEApmZi1ZATjVq88vjOj4ejUay8xq7OlGc980rW19t1eybqeZwpqR6VE4mz4cnFUAU7zuoyNUOdZQcItws7Hl8WrHQYd9cyx7E5zrH6mjjP1r50pX9jJdNeKD5jllGgMGlk1TIKQQG2STgU4IC3n_gQWqYapYr56B0rgDA9ek3Bh_GdHAI9-pk6VPwDj6owgbCzWx64TZEJvIUloPwB8X8fQyjo',
  christmas:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuA6FReQ5GsCrWLVLe9ntPqWfyD6rHgB45_ov1-0OXb1EdJgmeJSqKjZQWuVt6KiLfNvMvehznqsT3qODwoa8wPttef1Z04Fx35OcFGmp-vX5uF1U1V8KXI2ufdu_eL14UExXUp3LKuFMRkQCHQKdjabSuRZzl8Epb312PCxWg7Tf3xev6_MahClSoBE4iY1HfI8Hrx2U-i7fFGiusC4pFsJ3N5UQOxHILCli1xyq4sjTttWBzbkSHrvRYvE0I7XuxM',
  tutoring:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDK1EEKRa4vaenTvp3dUEa0u41obeESaZLOdj664fF9_Gs2xKNatCNbiVwCqz2hI9U_NVXcUQLBthAOyRYlrCaivCUlKX7w_1F_XMn3OvhOSD_pYC4D6tpbXnyFSimQlfl41Li7JJcpyUKxpmKracItLKm5XGGdYKyQpHrUFRGkZTg1zK96E3K4w3teVSmBdSgHhwR4NzjsYFgV6YHTcpS5arCtOUH0eL5h-tl2Q-0wXAB0rZU2KcMWyOMZej-Nspo',
  dental:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCAtSFST2BoTejP6eGXWoeEUXxSwuZek_F19j4oZQ02Gg6aAobxi4oM0nBTy-qK5Leoe2aQhNaY9XBz2pNfBwwKdOZu3emO-K6edWAOw2D_nPvMXc8S6stHtPD1Gg0D4nMrLlBZ-WUAj2a6kOcj_XSad5iUN2yRCdy8VfgJ0G-AJqkAn0kydXQHna_QD2c7MTOXdVd0jTOmS9LJxh2gV6nhcOQzjQpiPSaUCH8a-5nU6YNIt1C9PA6SnXp2-LrT-As',
};

export const mockCampaigns: TransparencyPanelCampaign[] = [
  {
    id: '6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c01',
    title: 'Material escolar para 2027',
    description: 'Cadernos, mochilas e livros para 320 crianças iniciarem o ano letivo.',
    coverImageUrl: photo.reading,
    status: 'Active',
    financialGoal: 50000,
    totalRaised: 32400,
    startDate: '2026-12-01T03:00:00Z',
    endDate: '2027-03-12T02:59:59Z',
    acceptsDonations: true,
    closingReason: null,
  },
  {
    id: '6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c02',
    title: 'Reforma da brinquedoteca',
    description: 'Piso novo, pintura e estantes para o espaço de brincar da sede.',
    coverImageUrl: photo.playroom,
    status: 'Active',
    financialGoal: 50000,
    totalRaised: 44000,
    startDate: '2026-10-15T03:00:00Z',
    endDate: '2027-01-31T02:59:59Z',
    acceptsDonations: true,
    closingReason: null,
  },
  {
    id: '6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c03',
    title: 'Cestas básicas para famílias',
    description: 'Cestas mensais para as famílias acompanhadas pela ONG.',
    coverImageUrl: photo.groceries,
    status: 'Paused',
    financialGoal: 40000,
    totalRaised: 16000,
    startDate: '2026-09-01T03:00:00Z',
    endDate: '2027-02-28T02:59:59Z',
    acceptsDonations: false,
    closingReason: null,
  },
  {
    id: '6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c04',
    title: 'Natal Solidário',
    description: 'Presentes e ceia de Natal para as crianças acolhidas.',
    coverImageUrl: photo.christmas,
    status: 'Active',
    financialGoal: 30000,
    totalRaised: 33600,
    startDate: '2026-11-01T03:00:00Z',
    endDate: '2026-12-24T02:59:59Z',
    acceptsDonations: true,
    closingReason: null,
  },
  {
    id: '6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c05',
    title: 'Aulas de reforço e leitura',
    description: 'Professores voluntários e material para o reforço escolar.',
    coverImageUrl: photo.tutoring,
    status: 'Active',
    financialGoal: 30000,
    totalRaised: 6900,
    startDate: '2026-11-20T03:00:00Z',
    endDate: '2027-06-30T02:59:59Z',
    acceptsDonations: true,
    closingReason: null,
  },
  {
    id: '6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c06',
    title: 'Atendimento odontológico infantil',
    description: 'Consultas e tratamentos com dentistas parceiros.',
    coverImageUrl: photo.dental,
    status: 'Active',
    financialGoal: 45000,
    totalRaised: 22950,
    startDate: '2026-08-01T03:00:00Z',
    endDate: '2027-04-30T02:59:59Z',
    acceptsDonations: true,
    closingReason: null,
  },
  {
    id: '6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c07',
    title: 'Inverno Quentinho 2026',
    description: 'Cobertores e agasalhos para o inverno.',
    coverImageUrl: null,
    status: 'Completed',
    financialGoal: 25000,
    totalRaised: 27900,
    startDate: '2026-04-01T03:00:00Z',
    endDate: '2026-07-31T02:59:59Z',
    acceptsDonations: false,
    closingReason: 'Data fim atingida',
  },
  {
    id: '6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c08',
    title: 'Passeio ao parque',
    description: 'Passeio de um dia com transporte e lanche.',
    coverImageUrl: null,
    status: 'Cancelled',
    financialGoal: 8000,
    totalRaised: 2350,
    startDate: '2026-05-01T03:00:00Z',
    endDate: '2026-06-30T02:59:59Z',
    acceptsDonations: false,
    closingReason: 'Parque fechado para reforma',
  },
  {
    // Inativa: só a gestão vê (não aparece no painel nem pelo id).
    id: '6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c09',
    title: 'Mutirão de leitura 2027',
    description: 'Livros e rodas de leitura nas férias para as turmas do contraturno.',
    coverImageUrl: null,
    status: 'Inactive',
    financialGoal: 15000,
    totalRaised: 0,
    startDate: '2027-02-01T03:00:00Z',
    endDate: '2027-07-01T02:59:59Z',
    acceptsDonations: false,
    closingReason: null,
  },
];

/** Quantidade de doações recebidas nos mocks (no backend real vem do contexto Campaigns, por evento). */
export const mockDonationsCount = 1248;
