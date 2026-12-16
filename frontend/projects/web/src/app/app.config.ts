import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { AuthSession } from './core/auth/auth-session';
import { authInterceptor } from './core/auth/auth.interceptor';
import { MockAuthSession } from './core/mocks/mock-auth-session';
import { MockCardTokenizer } from './core/mocks/mock-card-tokenizer';
import { CardTokenizer } from './core/payments/card-tokenizer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withViewTransitions(), withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])),
    // Login simulado até o Keycloak entrar; depois, trocar pela implementação OIDC.
    { provide: AuthSession, useExisting: MockAuthSession },
    // Gateway de pagamento simulado; depois, trocar pelo SDK do gateway escolhido.
    { provide: CardTokenizer, useExisting: MockCardTokenizer },
  ],
};
