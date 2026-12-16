import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { environment } from './environments/environment';

async function bootstrap(): Promise<void> {
  if (environment.useMockApi) {
    // Import dinâmico: no build de produção o MSW nem entra no pacote.
    const { startMockApi } = await import('./app/core/mocks/mock-api');
    await startMockApi();
  }
  await bootstrapApplication(App, appConfig);
}

bootstrap().catch((err) => console.error(err));
