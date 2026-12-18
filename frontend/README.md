# Frontend da Conexão Solidária

Workspace **Angular 22** com o design system e o app web. É web responsivo (desktop e celular a partir de 390 px), não aplicativo.

| Projeto | Pasta | O que é |
|---|---|---|
| `ui` | [`projects/ui`](projects/ui) | Design system: tokens, componentes base do Spartan e componentes do projeto. Importado como `@cs/ui` |
| `web` | [`projects/web`](projects/web) | App web (Painel de Transparência, doação, Minhas Doações, gestão de campanhas) |
| tema do Keycloak | (depois) | Páginas de login e cadastro com Keycloakify, usando a mesma lib `ui` |

As telas de referência estão em [`docs/frontend`](../docs/frontend/README.md) e no Figma.

## Como rodar

Pré-requisitos: Node 24 e Angular CLI 22 (ver [`docs/frontend/setup-angular-ia.md`](../docs/frontend/setup-angular-ia.md)).

```powershell
cd frontend
npm install
npm start               # app web em http://localhost:4200
npm run storybook       # catálogo do design system em http://localhost:6006
npm test                # testes (Vitest) da lib ui e do app
npm run build           # build de produção do app web
npm run build-storybook # Storybook estático em dist/storybook/ui
```

## Mocks da API (MSW)

Enquanto o backend não existe, o app roda com o **[MSW](https://mswjs.io)** (Mock Service Worker): os serviços do Angular fazem as chamadas HTTP de verdade e o MSW responde no navegador, como se fosse a API.

- Liga sozinho no `npm start` (`useMockApi: true` em `src/environments/environment.development.ts`). No build de produção ele nem entra no pacote.
- Para usar o backend real, troque `useMockApi` para `false`.
- Cenários pela URL, para ver os estados da tela: `?cenario=vazio`, `?cenario=erro`, `?cenario=lento` e, na tela de pagamento, `?cenario=pix-expirado` (o Pix vence em 20 s).
- **Login simulado:** enquanto o Keycloak não está no ar, "Entrar" loga direto como a doadora de teste (Maria Alves) e volta para a página de onde veio; "Sair" desloga. Para a **área de gestão**, abra `/gestao/campanhas` (ou "Área da ONG" no rodapé) sem estar logado: o login simulado entra como a gestora de teste (Ana Ribeiro). Logado como doador, a gestão mostra "acesso negado" com a opção de entrar com outra conta. As ações da gestão (criar, pausar, cancelar…) ficam guardadas até fechar a aba e aparecem no painel público; a capa enviada no mock vale só enquanto a página não é recarregada. A implementação fica atrás de `AuthSession` (`core/auth`), para trocar pelo Keycloak sem mexer nas telas.
- **CPF da primeira doação:** a doadora de teste começa sem CPF. O CPF informado fica guardado até fechar a aba. Use `529.982.247-25` para ver o erro de CPF já usado por outra conta; qualquer outro CPF válido (ex.: `111.444.777-35`) é aceito.
- **Pagamento simulado:** o Pix de teste é "pago" sozinho 15 s depois de criado, e a doação entra no total da campanha. No cartão, o gateway simulado (`MockCardTokenizer`, atrás de `CardTokenizer` em `core/payments`) aprova qualquer número válido (ex.: `4111 1111 1111 1111`) e recusa o `4000 0000 0000 0002`. As doações ficam guardadas até fechar a aba; Minhas doações começa com o histórico de exemplo do protótipo.
- Os contratos que o backend precisa seguir estão em [`docs/arquitetura/contratos-api.md`](../docs/arquitetura/contratos-api.md). Mudou um contrato? Atualize o documento, o model (`core/models`) e o handler (`core/mocks`).

## Design system

### Base

- **[Spartan](https://spartan.ng)** (o "shadcn do Angular"): o comportamento acessível vem do pacote `@spartan-ng/brain`, e o visual (*helm*) foi copiado para [`projects/ui/src/helm`](projects/ui/src/helm). O código é nosso e já está ajustado à diretiva v3.2.
- **Tailwind CSS 4** para as classes. Sem Sass ou Less: o Tailwind 4 não foi feito para rodar com pré-processadores, e o tema do Spartan lê variáveis CSS em tempo de execução.
- Estilo do Spartan: `maia` (botões em pílula, cards com borda fina e sem sombra), definido em [`components.json`](components.json).

### Tokens

Ficam em [`projects/ui/src/styles/theme.css`](projects/ui/src/styles/theme.css), com os nomes do tema do Spartan e os valores do protótipo aprovado (v3.2):

| Token | Valor | Uso |
|---|---|---|
| `--primary` | `#0a6e8a` | Único azul: botão principal (Doar, Cadastrar, Salvar), barras, links, foco |
| `--background` | `#f5f5f7` | Fundo da página |
| `--card` | `#ffffff` | Cards e campos |
| `--foreground` / `--muted-foreground` | `#1d1d1f` / `#6e6e73` | Texto principal / secundário |
| `--secondary` | `#e8e8ed` | Botão secundário, trilho da barra |
| `--destructive` | `#c4291c` | Só campanha Cancelada e erro de campo |

Fonte **Inter** (pacote `@fontsource-variable/inter`, sem depender do Google Fonts). Raios: campo 12 px, card 24 px, botão em pílula de 44 px.

### Regra de cor

**Cor só com função, sem sobreposições.** Nada de gradiente, vidro tingido, glow, overlay sobre foto ou selo colorido. Translucidez só no menu fixo. Status é um ponto cinza com texto; vermelho só em Cancelada.

### Movimento

Movimento fluido, **só com recursos nativos**: CSS, `animate.enter`/`animate.leave` do Angular e View Transitions do router (sem `@angular/animations`, que foi descontinuado, e sem bibliotecas). Demonstração em *Fundamentos/Movimento* no Storybook.

| Token | Valor | Uso |
|---|---|---|
| `--ease-smooth` | `cubic-bezier(0.32, 0.72, 0, 1)` | Entrar, sair, painéis |
| `--ease-spring` | mola sem bounce (`linear()`) | Cards e deslocamentos |
| `--ease-spring-bounce` | mola com 2,8% de bounce | Só toque físico: soltar o botão, trocar o segmento |
| `--duration-press` / `-fast` / `-base` / `-spring` / `-slow` | 100 / 200 / 350 / 500 / 900 ms | Toque / hover / entrar-sair / molas / barra enchendo |

| Classe | Como usar | Efeito |
|---|---|---|
| `cs-enter` | `animate.enter="cs-enter"` (com `[style.--cs-stagger]="i"` para escalonar 60 ms por item) | Sobe 12 px e aparece |
| `cs-leave` | `animate.leave="cs-leave"` | Some encolhendo de leve |
| `cs-reveal` | `class="cs-reveal"` | Entra quando chega na tela ao rolar (scroll-driven, sem JS) |
| `cs-pressable` | `class="cs-pressable"` (o botão já usa) | Afunda no toque e volta com mola |
| `cs-progress-fill` | já na barra de progresso | Enche da esquerda ao aparecer |

Já animados: botão (toque com mola), card (sobe no hover), controle segmentado (pílula desliza), barra (enche), painel do menu (desliza com a curva suave, fundo escurece sem desfoque), mensagem de erro do campo (entra e sai) e troca de página (View Transitions).

**Regras:**
- Responder no pointer-down, não no clique; nada de esperar a animação para dar feedback.
- Animar só `transform` e `opacity` (a barra também usa `width`).
- Bounce só onde há toque físico. Entradas e painéis nunca passam do ponto.
- Nada de animação em loop, parallax ou fundo em movimento.
- Com "reduzir movimento" no sistema, tudo vira um fade curto; nada se desloca ou escala.

### Componentes

| Componente | Import | Observação |
|---|---|---|
| Botão | `HlmButton` de `@spartan-ng/helm/button` | `variant`: `default` (azul), `secondary`, `ghost`; `size`: `default` (44 px), `sm`, `lg` |
| Campo | `@spartan-ng/helm/field`, `/input`, `/label` | Rótulo, ajuda e erro com ARIA ligados |
| Máscaras | `CpfMask`, `MoneyMask` de `@cs/ui` | `csCpfMask` (`000.000.000-00`) e `csMoneyMask` (`1.234,56`) |
| Formatação | `formatCpf`, `isValidCpf`, `maskCpf`, `formatBrl`, `parseMoneyInput` de `@cs/ui` | Validação do CPF pelos dígitos verificadores |
| Controle segmentado | `SegmentedControl` de `@cs/ui` | Rádios nativos (Pix/Cartão, Em andamento/Encerradas) |
| Barra de progresso | `@spartan-ng/helm/progress` | Trilho cinza de 6 px |
| Status da campanha | `CampaignStatusBadge` de `@cs/ui` | Recebe o status em inglês (`Active`…) e mostra em português |
| Card de campanha | `CampaignCard` de `@cs/ui` | Foto limpa, valores, %, "Meta superada" e Doar/Indisponível |
| Menu | `Navbar` de `@cs/ui` | Translúcido; hambúrguer com painel lateral abaixo de 768 px; `badge` mostra o selo da área (ex.: "Gestão") |
| Rodapé | `Footer` de `@cs/ui` | |
| Estado vazio | `EmptyState` de `@cs/ui` | Ícone, título, texto e ação opcional (vazio ou erro) |
| Data | `formatDate` de `@cs/ui` | ISO → `dd/mm/aaaa` no fuso de Brasília |
| Upload de imagem | `ImageUpload` de `@cs/ui` | Arrastar ou escolher; confere JPG/PNG/WebP até 5 MB e mostra a prévia com Trocar e Remover |
| Modal com motivo | `ReasonDialog` de `@cs/ui` | `<dialog>` nativo (foco preso, Esc fecha); pede o motivo de concluir/cancelar; `destructive` deixa o botão vermelho |

Toast e bloco do Pix entram junto com as telas que os usam (`ng g @spartan-ng/cli:ui <nome>` adiciona o componente base em `projects/ui/src/helm`).

### Acessibilidade

- O Storybook roda o **axe** em cada história (addon `a11y`, falha como erro).
- Botões têm 44 px de altura, o foco aparece com contorno azul e o status nunca depende só da cor.
- Contraste conferido: azul sobre branco 5,8:1; texto secundário sobre o fundo 4,6:1.

## Estrutura

```
frontend/
├── components.json          # configuração do CLI do Spartan
├── projects/
│   ├── ui/
│   │   ├── .storybook/      # Storybook 11 (angular-vite) + Tailwind
│   │   └── src/
│   │       ├── helm/        # componentes base do Spartan (código nosso)
│   │       ├── lib/         # componentes e utilitários do projeto (@cs/ui)
│   │       ├── stories/     # histórias do Storybook
│   │       └── styles/      # theme.css (tokens)
│   └── web/                 # app web
│       ├── mock-public/     # service worker do MSW (só no ng serve)
│       └── src/
│           ├── environments/        # apiUrl e useMockApi
│           └── app/
│               ├── core/
│               │   ├── auth/        # AuthSession (login) e o interceptor do token
│               │   ├── config/      # apiUrl()
│               │   ├── payments/    # CardTokenizer (tokenização do cartão pelo gateway)
│               │   ├── models/      # contratos da API, um *.model.ts por contexto
│               │   └── mocks/       # MSW: dados e handlers por contexto
│               └── features/        # uma pasta por tela
│                   └── transparency-panel/
│                       ├── transparency-panel.ts / .html   # página
│                       ├── components/                     # partes da página
│                       ├── services/                       # leitura da API (httpResource)
│                       └── utils/                          # funções puras da tela (ex.: pick-featured)
└── CLAUDE.md                # regras do Angular para IA + regras do design system
```

A lib `ui` é consumida direto do código-fonte (caminhos no `tsconfig.json`), não é publicada como pacote.
