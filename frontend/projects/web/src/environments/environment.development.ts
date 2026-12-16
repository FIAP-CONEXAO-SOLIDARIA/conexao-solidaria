/**
 * Configuração do `ng serve`. Enquanto o backend não existe, o MSW responde as chamadas
 * para `/api` com os dados de `app/core/mocks`. Para usar o backend, troque `useMockApi` para `false`.
 */
export const environment = {
  apiUrl: '/api',
  useMockApi: true,
};
