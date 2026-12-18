import preview from '../../.storybook/preview';
import { Footer } from '../lib/footer/footer';
import { Navbar } from '../lib/navbar/navbar';

const meta = preview.meta({
  title: 'Componentes/Menu e rodapé',
  component: Navbar,
  parameters: { layout: 'fullscreen' },
});

/** Visitante: Entrar e Cadastrar levam às páginas do Keycloak. */
export const Visitante = meta.story({
  args: {
    links: [
      { label: 'Campanhas', route: '/' },
      { label: 'Entrar', href: '#entrar' },
      { label: 'Cadastrar', href: '#cadastrar', primary: true },
    ],
  },
});

export const Doador = meta.story({
  args: {
    links: [
      { label: 'Campanhas', route: '/' },
      { label: 'Minhas doações', route: '/minhas-doacoes' },
      { label: 'Sair', href: '#sair' },
    ],
    user: { name: 'Ana Souza' },
  },
});

/** Área de gestão: selo "Gestão" ao lado do logo. */
export const Gestao = meta.story({
  args: {
    links: [
      { label: 'Campanhas', route: '/gestao/campanhas' },
      { label: 'Painel público', route: '/' },
      { label: 'Sair', href: '#sair' },
    ],
    user: { name: 'Ana Ribeiro' },
    badge: 'Gestão',
  },
});

/** Em 390 px, os links vão para o painel do botão hambúrguer. */
export const Celular = meta.story({
  args: Visitante.input.args,
  globals: { viewport: { value: 'mobile' } },
});

export const Rodape = meta.story({
  render: () => ({
    moduleMetadata: { imports: [Footer] },
    template: `
      <cs-footer [links]="[
        { label: 'Como usamos as doações', href: '#como-usamos' },
        { label: 'Prestação de contas', href: '#prestacao-de-contas' }
      ]" />`,
  }),
});
