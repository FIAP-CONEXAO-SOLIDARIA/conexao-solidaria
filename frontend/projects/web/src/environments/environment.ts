/** Configuração do build de produção. A API real responde em `/api` (via gateway ou proxy). */
export const environment = {
  apiUrl: '/api',
  /** Mocks de rede (MSW) desligados: as chamadas vão para o backend. */
  useMockApi: false,
};
