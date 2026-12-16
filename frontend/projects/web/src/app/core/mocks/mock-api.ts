import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

/**
 * Liga o MSW no navegador: as chamadas para a API passam a ser respondidas pelos handlers.
 * Só é carregado quando `environment.useMockApi` é `true` (no `ng serve`).
 */
export async function startMockApi(): Promise<void> {
  await setupWorker(...handlers).start({
    // Fotos, fontes e o próprio app passam direto; só a API é simulada.
    onUnhandledFrame: 'bypass',
    quiet: true,
  });
}
