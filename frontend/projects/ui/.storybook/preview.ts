import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { applicationConfig, definePreview } from '@storybook/angular-vite';

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  decorators: [applicationConfig({ providers: [provideRouter([], withDisabledInitialNavigation())] })],
  parameters: {
    layout: 'padded',
    backgrounds: {
      options: {
        page: { name: 'Fundo da página', value: '#f5f5f7' },
        card: { name: 'Card (branco)', value: '#ffffff' },
      },
    },
    viewport: {
      options: {
        mobile: { name: 'Celular (390 px)', styles: { width: '390px', height: '844px' } },
        desktop: { name: 'Desktop (1280 px)', styles: { width: '1280px', height: '800px' } },
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // Falha de acessibilidade aparece como erro no painel (WCAG AA é obrigatório no projeto).
    a11y: { test: 'error' },
  },
  initialGlobals: {
    backgrounds: { value: 'page' },
  },
});
