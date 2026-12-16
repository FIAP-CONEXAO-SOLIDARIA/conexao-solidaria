/**
 * Substitui `mock-api.ts` no build de produção (fileReplacements no angular.json),
 * para o MSW e os dados simulados não entrarem no pacote.
 */
export async function startMockApi(): Promise<void> {
  // Nada: em produção as chamadas vão para a API real.
}
