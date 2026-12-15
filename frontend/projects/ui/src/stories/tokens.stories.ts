import { Component } from '@angular/core';
import preview from '../../.storybook/preview';

interface Swatch {
  token: string;
  value: string;
  use: string;
}

@Component({
  selector: 'cs-tokens-doc',
  template: `
    <section class="max-w-4xl">
      <h1 class="text-title-1">Tokens</h1>
      <p class="text-muted-foreground mt-2">
        Diretiva v3.2: cinzas + um único acento. Cor só com função, sem sobreposições.
      </p>

      <h2 class="text-title-2 mt-10 mb-4">Cores</h2>
      <ul class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        @for (swatch of swatches; track swatch.token) {
          <li class="bg-card border-border flex items-center gap-4 rounded-2xl border p-3">
            <span class="border-border size-12 shrink-0 rounded-xl border" [style.background]="swatch.value"></span>
            <span>
              <code class="text-sm font-semibold">--{{ swatch.token }}</code>
              <span class="text-muted-foreground block text-caption">{{ swatch.value }} · {{ swatch.use }}</span>
            </span>
          </li>
        }
      </ul>

      <h2 class="text-title-2 mt-10 mb-4">Tipografia (Inter)</h2>
      <div class="bg-card border-border space-y-4 rounded-card border p-8">
        <p class="text-display">Cada real, à vista.</p>
        <p class="text-title-1">Título 1 · 40px</p>
        <p class="text-title-2">Título 2 · 28px</p>
        <p class="text-title-3">Título 3 · 18px</p>
        <p class="text-body">Corpo · 16px. Hierarquia por tamanho, peso e espaço.</p>
        <p class="text-callout font-semibold">Callout · 15px (botões)</p>
        <p class="text-caption text-muted-foreground">Legenda · 13px (status, ajuda)</p>
      </div>

      <h2 class="text-title-2 mt-10 mb-4">Raios</h2>
      <div class="flex flex-wrap items-end gap-6 text-caption text-muted-foreground">
        <div><div class="bg-card border-border h-12 w-40 rounded-field border"></div>Campo · 12px</div>
        <div><div class="bg-card border-border h-24 w-40 rounded-card border"></div>Card · 24px</div>
        <div><div class="bg-primary h-11 w-40 rounded-full"></div>Botão · pílula</div>
      </div>
    </section>
  `,
})
class TokensDoc {
  protected readonly swatches: Swatch[] = [
    { token: 'primary', value: '#0a6e8a', use: 'Doar, Cadastrar, Salvar, barras, links e foco' },
    { token: 'primary-hover', value: '#00546b', use: 'hover do botão principal' },
    { token: 'background', value: '#f5f5f7', use: 'fundo da página' },
    { token: 'card', value: '#ffffff', use: 'cards e campos' },
    { token: 'foreground', value: '#1d1d1f', use: 'texto principal' },
    { token: 'muted-foreground', value: '#6e6e73', use: 'texto secundário' },
    { token: 'secondary', value: '#e8e8ed', use: 'botão secundário, trilho da barra' },
    { token: 'input', value: '#d2d2d7', use: 'borda de campo' },
    { token: 'border', value: 'rgb(0 0 0 / 0.08)', use: 'borda de card e divisórias' },
    { token: 'destructive', value: '#c4291c', use: 'só Cancelada e erro de campo' },
  ];
}

const meta = preview.meta({
  title: 'Fundamentos/Tokens',
  component: TokensDoc,
  parameters: { layout: 'padded' },
});

export const Tokens = meta.story({});
