# Setup do Angular com IA

Ambiente para desenvolver o frontend em Angular com o Claude Code, seguindo o guia oficial [angular.dev/ai](https://angular.dev/ai). Configurado e testado em 2026-12-15.

## O que está configurado

| Item | Versão / local | Para que serve |
|---|---|---|
| Node.js | 24.22.3 | O Angular 22 exige `^22.22.3`, `^24.15.0` ou `>=26` |
| Angular CLI (global) | 22.3.1 | Criar, compilar e testar o projeto |
| MCP do Angular | [`.mcp.json`](../../.mcp.json) na raiz | Dá ao Claude as ferramentas do CLI e a documentação oficial |
| Skill `angular-developer` | `.agents/skills/` | Boas práticas: signals, Signal Forms, rotas, DI, acessibilidade, testes |
| Skill `angular-new-app` | `.agents/skills/` | Criação de projetos |

Ferramentas do MCP: `get_best_practices`, `search_documentation`, `list_projects`, `run_target` (build, testes), `devserver_start`, `devserver_wait_for_build`, `devserver_stop`, `onpush_zoneless_migration` e `ai_tutor`.

## Preparar outro computador

```powershell
winget install --id OpenJS.NodeJS.24 --exact
```

```powershell
npm install -g @angular/cli@22
```

O `.mcp.json` e as skills vêm com o repositório. Ao abrir o Claude Code na raiz, aprove o servidor `angular-cli` quando ele perguntar.

## Criar o projeto

O local e a organização do projeto ainda estão em definição. Ao criar, use `--ai-config=claude-code`, que gera o `CLAUDE.md` com as regras oficiais do Angular:

```powershell
ng new <nome> --ai-config=claude-code
```

- A skill `angular-new-app` ainda cita `--ai-config=claude`. Esse valor não existe mais no CLI 22.3; o correto é `claude-code`.
- O `ng new` também gera um `.mcp.json` dentro do projeto. Como o Claude Code é aberto na raiz do repositório, vale o da raiz, e o gerado pode ser apagado.

## Atualizar

```powershell
npm install -g @angular/cli@22
```

```powershell
npx skills update angular-developer angular-new-app
```

O `.mcp.json` está fixado na versão 22. Ao migrar para uma versão maior, atualize o CLI, o `.mcp.json` e o projeto (`ng update`) juntos.

## Recursos de IA dentro do produto

Nada disto está decidido ou instalado. São os caminhos que o guia oferece:

- **[Genkit](https://genkit.dev):** fluxos de IA no servidor, com vários provedores de modelo. Precisa de um servidor Node.
- **[Firebase AI Logic](https://firebase.google.com/products/vertex-ai-in-firebase) e [Gemini API](https://ai.google.dev/gemini-api/docs):** modelos do Google.
- **[WebMCP](https://angular.dev/ai/webmcp) (experimental):** o site expõe ações, inclusive Signal Forms, como ferramentas para agentes de IA.
- **[Padrões de design](https://angular.dev/ai/design-patterns):** `resource` e `linkedSignal` para respostas de modelos, com streaming.

Chave de API nunca vai para o código do navegador (nem em `environments.ts`): a chamada ao modelo passa por um servidor.
