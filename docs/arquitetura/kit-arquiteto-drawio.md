# Kit "Arquiteto draw.io": setup para Codex (ou Claude Code)

> **Para o agente (Codex):** este arquivo é autocontido. Faça o setup da seção 2 e crie **exatamente** os arquivos da seção 3, com o conteúdo de cada bloco copiado sem alterações. No fim, rode o teste da seção 4 e mostre o resultado ao usuário.

## 1. O que é
Uma skill que desenha arquitetura de software no draw.io no estilo **fluxo de serviços**: entrada HTTP → API → fila → worker → evento, com bancos embaixo, setas rotuladas, ícones da biblioteca Azure (`azure2`, embutida no draw.io), um **board** com raias por processo, **fluxos de referência** (blocos como `PAY01` que apontam para o detalhe) e **cartões de contrato** das mensagens.

O kit tem três peças:
- `SKILL.md`: as diretivas (padrões visuais, nomes, layout, estilos, como trabalhar).
- `scripts/board.js`: gera a página do board a partir de um JSON (Node 18+, sem dependências).
- `scripts/example.json`: um exemplo completo de spec.

## 2. Pré-requisitos e setup
1. **draw.io Desktop** (para abrir, exportar PNG/SVG e validar): https://github.com/jgraph/drawio-desktop/releases
   - Windows: `C:\Program Files\draw.io\draw.io.exe` (não entra no PATH).
   - macOS: `/Applications/draw.io.app/Contents/MacOS/draw.io`. Linux: `drawio`.
2. **Node.js 18+** (`node -v`).
3. **Plugin oficial do draw.io** (opcional, mas recomendado: traz a busca de ícones `find-shapes.js`, conversão de Mermaid e layouts):
   - Codex: `codex plugin marketplace add jgraph/drawio-mcp` e depois `codex plugin add drawio@drawio`
   - Claude Code: `/plugin marketplace add jgraph/drawio-mcp` e depois `/plugin install drawio@drawio`
4. **Onde instalar a skill** (crie a pasta `arquiteto-drawio` com os arquivos da seção 3):
   - Codex, por usuário: `~/.agents/skills/arquiteto-drawio/` (versões antigas do Codex leem `~/.codex/skills/`; na dúvida, confira em `/skills` se ela apareceu).
   - Codex, por repositório: `<repo>/.agents/skills/arquiteto-drawio/`.
   - Claude Code: `~/.claude/skills/arquiteto-drawio/` ou `<repo>/.claude/skills/arquiteto-drawio/`.
   - Reinicie o agente se a skill não aparecer.

## 3. Arquivos

### 3.1 `arquiteto-drawio/SKILL.md`
````markdown
---
name: arquiteto-drawio
description: Use ao desenhar, alterar ou revisar arquitetura de software no draw.io como fluxo de serviços (APIs, workers, filas, eventos, contratos de mensagem, bancos, integrações externas), num board com raias por processo e fluxos de referência.
---

# Arquiteto draw.io

Desenha a arquitetura como fluxo de serviços: quem chama, qual API recebe, qual mensagem sai (e com quais dados), qual worker consome e o que é salvo.

## Como trabalhar
1. Leia o contexto do projeto (README, documentos de negócio, decisões já tomadas). O desenho não pode contrariar uma decisão registrada; se precisar, aponte o conflito e pergunte.
2. Trabalhe **um módulo/processo por vez**, conversando antes de desenhar. Para cada um, responda com o usuário o roteiro abaixo e espere o ok.
3. Monte (ou atualize) o JSON do board e gere com `scripts/board.js` (seção "Gerar"). O script substitui só a página indicada; as outras páginas do arquivo ficam intactas.
4. Se o usuário já editou o board à mão no draw.io, **não regenere essa página**: edite só as células necessárias no XML, usando os estilos da seção "Estilos".
5. Exporte o PNG, **olhe a imagem** e corrija texto cortado, seta cruzando ícone, rótulo ou cartão sobreposto.
6. Registre aqui, na seção "Padrões do projeto", tudo que o usuário aprovar (ícone novo, código de referência, nome).
7. Não faça commit nem push sem o ok do usuário.

### Roteiro por módulo
1. **Entradas:** quem chama (usuário, sistema externo, agendador) e por qual rota.
2. **Síncrono:** o que a API resolve na hora e responde (validações, erros 4xx).
3. **Assíncrono:** que mensagem sai, para quem, e **com quais dados** (contrato).
4. **Consumo:** quem consome, o que faz e o que publica depois.
5. **Persistência:** o que cada serviço grava e onde (cada serviço só escreve no próprio banco).
6. **Falhas:** retry, DLQ, compensação. O detalhe vai para um fluxo de referência.

## Ícones (biblioteca `azure2`, embutida no draw.io)
O ícone representa o **papel**, não o produto: uma fila RabbitMQ usa o ícone do Service Bus.

| Papel (`type` no JSON) | Imagem em `img/lib/azure2/` | L x A |
|---|---|---|
| `entry`: entrada HTTP / rota | `app_services/App_Service_Domains.svg` | 65x52 |
| `service`: API e worker | `general/Code.svg` | 64x52 |
| `queue`: fila, mensagem a processar | `integration/Service_Bus.svg` | 68x60 |
| `event`: evento publicado (já aconteceu) | `integration/System_Topic.svg` | 68x60 |
| `database`: banco | `databases/SQL_Database.svg` | 48x64 |
| `identity`: provedor de identidade (Keycloak etc.) | `identity/External_Identities.svg` | 62x68 |
| `email`: e-mail / SMTP | `other/Azure_Communication_Services.svg` | 68x50 |
| `external`: sistema externo (gateway de pagamento etc.) | `integration/API_Management_Services.svg` | 65x60 |
| `storage`: arquivos / blob | `storage/Storage_Accounts.svg` | 65x52 |
| `cache`: cache | `databases/Cache_Redis.svg` | 64x52 |
| `monitor`: observabilidade | `management_governance/Monitor.svg` | 64x64 |

Para um papel novo, busque com o plugin do draw.io (`node <pasta-da-skill-drawio>/scripts/find-shapes.js "azure2 <termo>"`), troque `https://app.diagrams.net/img/` por `img/` e adicione em `ICONS` no `board.js` (ou em `"icons"` no JSON: `"tipo": ["pasta/Arquivo", L, A]`). Use sempre o caminho relativo `img/lib/azure2/...`: o draw.io Desktop resolve offline.

## Nomes
- Escolha um idioma para o diagrama e use-o em tudo (serviços, rotas, filas, rótulos, títulos).
- Serviço: kebab-case, `<modulo>-api`, `<modulo>-worker`, `<modulo>-db`.
- Fila e evento: snake_case. Fila (algo a processar) termina em `_event` (`order_placed_event`); evento publicado é o fato no passado (`order_paid`).
- Campo de contrato: camelCase (`orderId`, `total`).
- Entrada: verbo e rota REST no plural (`POST /orders`).
- Rótulo de seta: curto, verbo dizendo a ação (`Saves pending order`). Entre serviço e fila, sem rótulo.
- O mesmo serviço pode aparecer em várias raias; mesmo nome é o mesmo serviço.

## Board
- **Em cima, o fluxo principal:** uma raia por processo (azul), lado a lado, com o nome no topo, ligadas por setas grossas no cabeçalho. Ex.: 1. Cadastro e login, 2. Pedido, 3. Pagamento...
- **Embaixo, os fluxos de referência** (raias amarelas): todo detalhe que polui o fluxo principal (integração externa, estorno, retry/DLQ) vira um **bloco de referência** e o fluxo completo fica aqui.
- **Bloco de referência:** retângulo amarelo tracejado 150x60, código em negrito + ação (`PAY01` / Charges payment). O `id` da raia de detalhe é o próprio código; o bloco tem um link `data:action/json` com `scroll` até ela (clicável no draw.io).
- **Código:** três letras e dois números (`PAY01`, `REF01`, `MSG01`). Liste os códigos em uso em "Padrões do projeto".
- **Legenda** (opcional, num canto): ícones por papel e o envelope das mensagens.

## Contratos de mensagem
Toda fila e todo evento importante tem contrato: **contrato em cima, persistência embaixo**.
- **No ícone:** o nó vira `<object>` com uma propriedade por campo (no draw.io: *Edit Data*, `Ctrl+M`) e um `tooltip` com o payload.
- **Cartão** (aparece no PNG): acima do ícone, ~40 px, ligado por linha tracejada sem seta. Cabeçalho: nome, versão e exchange/tópico. Corpo: `campo: tipo`, um por linha; opcional leva `?`. Até 7 campos.
- **Envelope comum** (mostre uma vez, na legenda): `messageId` (idempotência), `occurredAt` (UTC), `correlationId` (rastreio), `version`.
- Nunca dados de cartão nem senha no contrato; dado pessoal, só o id. Mudou campo obrigatório: nova versão (`v2`), as duas convivem.

## Layout
- Fluxo horizontal, esquerda para direita: entrada → API → fila → worker → evento.
- **Acima** da mensagem: o cartão de contrato. **Abaixo** de quem usa: banco e dependências síncronas (seta com `"down": true`).
- O `board.js` usa grade: colunas a cada 210 px, linhas a cada 200 px, e reserva espaço para os cartões quando a faixa tem contratos. Posicione por `col`/`row`, não por pixel.
- Seta entre raias ou que contorna ícones: use `points` (coordenadas absolutas) para passar por fora, por exemplo pelo vão entre raias ou por baixo do conteúdo.
- Dois elementos que saem do mesmo serviço para baixo: abra em "garfo" com `points` numa mesma altura.

## Gerar
```bash
node <pasta-da-skill>/scripts/board.js board.json docs/arquitetura/arquitetura.drawio --page Board
# Windows
"/c/Program Files/draw.io/draw.io.exe" -x -f png -b 20 -s 2 -p 1 -o docs/arquitetura/board.png docs/arquitetura/arquitetura.drawio
# macOS: /Applications/draw.io.app/Contents/MacOS/draw.io ... | Linux: drawio ...
```
`-p` é o número da página (começa em 1). Mensagens de erro de cache/GPU no terminal são inofensivas; se a exportação falhar com "GPU process isn't usable", adicione `--disable-gpu`. Exporte também `-f svg -e` se quiser uma imagem que continua editável.

### Formato do JSON
- `title`, `refTitle`: títulos das duas faixas.
- `lanes`: `{ "id", "title", "kind": "main" | "ref", "width"? }`. A ordem define a posição.
- `nodes`: `{ "id", "lane", "type", "col", "row", "label" }`.
  - Bloco de referência: `"type": "ref", "code": "PAY01", "label": "Charges payment", "target": "<id da raia ref>"`.
  - Mensagem com contrato: `"contract": { "version": 1, "exchange": "orders.events", "fields": { "orderId": "uuid" } }`.
- `edges`: `{ "from", "to", "label"?, "down"?, "exit"?/"entry"? ("r","l","t","b"), "points"? [[x,y]], "labelPos"? (-1..1), "dashed"? }`.
- `icons` (opcional): sobrescreve ou acrescenta papéis.
- `grid` (opcional): `colStep`, `rowStep`, `padX`, `firstRow`, `contractSpace`.

## Estilos (para editar o XML à mão)
Ícone:
```
image;aspect=fixed;html=1;align=center;fontSize=12;image=img/lib/azure2/<imagem>;labelPerimeter=1;
```
Seta (em seta que sai para baixo, não fixe `exitX/exitY`, senão ela cruza o nome do ícone):
```
edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=light-dark(#8A94A6, #676f7f);strokeWidth=1.25;startSize=8;endArrow=blockThin;endFill=1;endSize=7;
```
Rótulo da seta (célula filha da seta, `connectable="0"`, `parent="<id da seta>"`):
```
edgeLabel;html=1;align=center;verticalAlign=middle;resizable=0;points=[];fontSize=11;fontColor=#333333;labelBackgroundColor=#f5f5f5;labelBorderColor=#666666;labelPadding=0 4;
```
Raia principal / de referência:
```
swimlane;html=1;startSize=40;fontSize=16;fontStyle=1;collapsible=0;rounded=1;arcSize=4;fillColor=#dae8fc;strokeColor=#6c8ebf;swimlaneFillColor=none;
swimlane;html=1;startSize=40;fontSize=16;fontStyle=1;collapsible=0;rounded=1;arcSize=4;fillColor=#fff2cc;strokeColor=#d6b656;swimlaneFillColor=none;
```
Bloco de referência:
```
rounded=1;whiteSpace=wrap;html=1;fontSize=12;fillColor=#fff2cc;strokeColor=#d6b656;strokeWidth=2;fontColor=#333333;dashed=1;
```
Cartão de contrato e a linha até o ícone:
```
rounded=1;arcSize=6;whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacingLeft=8;spacingTop=4;fontSize=10;fontFamily=Courier New;fillColor=#e1d5e7;strokeColor=#9673a6;
endArrow=none;dashed=1;html=1;strokeColor=#9673a6;strokeWidth=1;
```
Seta grossa entre raias principais:
```
html=1;exitX=1;exitY=0;exitDy=20;exitPerimeter=0;entryX=0;entryY=0;entryDy=20;entryPerimeter=0;strokeColor=#6c8ebf;strokeWidth=3;endArrow=block;endSize=4;
```
Regras do XML: sem comentários `<!-- -->`; escape `&`, `<`, `"` em atributos; ids únicos; toda seta tem `<mxGeometry relative="1" as="geometry"/>`; células dentro de uma raia usam `parent="<id da raia>"` e coordenadas relativas a ela.

## Padrões do projeto
Preencha conforme o usuário aprovar.

| Item | Valor |
|---|---|
| Idioma do diagrama | |
| Arquivo do board | |
| Códigos de referência em uso | |
| Ícones extras aprovados | |
| Módulos já desenhados | |
````

### 3.2 `arquiteto-drawio/scripts/board.js`
```javascript
#!/usr/bin/env node
// Gera um board de arquitetura (.drawio) a partir de um JSON.
// Uso: node board.js spec.json saida.drawio [--page "Board"]
// Se o .drawio já existir, só a página com o mesmo nome é substituída; as outras ficam.
const fs = require('fs');
const [specFile, outFile] = process.argv.slice(2);
const pageName = (process.argv.indexOf('--page') > 0) ? process.argv[process.argv.indexOf('--page') + 1] : 'Board';
if (!specFile || !outFile) { console.error('uso: node board.js spec.json saida.drawio [--page Nome]'); process.exit(1); }
const S = JSON.parse(fs.readFileSync(specFile, 'utf8'));

// Papel -> [imagem em img/lib/azure2/, largura, altura]. Edite aqui para trocar ícones.
const ICONS = Object.assign({
  entry: ['app_services/App_Service_Domains', 65, 52],
  service: ['general/Code', 64, 52],
  queue: ['integration/Service_Bus', 68, 60],
  event: ['integration/System_Topic', 68, 60],
  database: ['databases/SQL_Database', 48, 64],
  identity: ['identity/External_Identities', 62, 68],
  email: ['other/Azure_Communication_Services', 68, 50],
  external: ['integration/API_Management_Services', 65, 60],
  storage: ['storage/Storage_Accounts', 65, 52],
  cache: ['databases/Cache_Redis', 64, 52],
  monitor: ['management_governance/Monitor', 64, 64],
}, S.icons || {});

const G = Object.assign({ colStep: 210, rowStep: 200, padX: 90, firstRow: 150, contractSpace: 150, laneGap: 20, bandGap: 100, laneHeader: 40 }, S.grid || {});
const COLORS = { main: ['#dae8fc', '#6c8ebf'], ref: ['#fff2cc', '#d6b656'] };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const geo = (x, y, w, h) => `<mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/>`;

let cells = '', edges = '';
const nodes = {};
// 1. posiciona as raias: "main" lado a lado em cima, "ref" lado a lado embaixo
const bands = { main: [], ref: [] };
(S.lanes || []).forEach(l => bands[l.kind === 'ref' ? 'ref' : 'main'].push(l));
let y0 = 80;
for (const kind of ['main', 'ref']) {
  const lanes = bands[kind]; if (!lanes.length) continue;
  const hasContracts = lanes.some(l => S.nodes.some(n => n.lane === l.id && n.contract));
  const rows = Math.max(...lanes.map(l => Math.max(0, ...S.nodes.filter(n => n.lane === l.id).map(n => n.row || 0)))) + 1;
  const h = G.firstRow + (hasContracts ? G.contractSpace : 0) + (rows - 1) * G.rowStep + 160;
  if (kind === 'ref' && S.refTitle !== false) { cells += `<mxCell id="title-ref" parent="1" style="text;html=1;align=left;verticalAlign=middle;fontSize=24;fontStyle=1;" value="${esc(S.refTitle || 'Reference flows')}" vertex="1">${geo(40, y0 - 60, 900, 40)}</mxCell>`; }
  let x = 40;
  for (const l of lanes) {
    const cols = Math.max(0, ...S.nodes.filter(n => n.lane === l.id).map(n => n.col || 0)) + 1;
    Object.assign(l, { x, y: y0, w: l.width || (2 * G.padX + (cols - 1) * G.colStep), h, rowBase: y0 + G.firstRow + (hasContracts ? G.contractSpace : 0) });
    const [f, st] = COLORS[l.kind === 'ref' ? 'ref' : 'main'];
    cells += `<mxCell id="${l.id}" parent="1" style="swimlane;html=1;startSize=${G.laneHeader};fontSize=16;fontStyle=1;collapsible=0;rounded=1;arcSize=4;fillColor=${f};strokeColor=${st};swimlaneFillColor=none;" value="${esc(l.title)}" vertex="1">${geo(l.x, l.y, l.w, l.h)}</mxCell>`;
    x += l.w + G.laneGap;
  }
  y0 += h + G.bandGap + 40;
}
if (S.title) cells = `<mxCell id="title" parent="1" style="text;html=1;align=left;verticalAlign=middle;fontSize=24;fontStyle=1;" value="${esc(S.title)}" vertex="1">${geo(40, 20, 900, 40)}</mxCell>` + cells;
const laneOf = id => S.lanes.find(l => l.id === id) || (() => { throw new Error('raia inexistente: ' + id); })();

// 2. nós: ícones, blocos de referência e cartões de contrato
for (const n of S.nodes) {
  const L = laneOf(n.lane);
  const cx = L.x + G.padX + (n.col || 0) * G.colStep, cy = L.rowBase + (n.row || 0) * G.rowStep;
  nodes[n.id] = { cx, cy, L };
  if (n.type === 'ref') {
    const link = 'data:action/json,' + JSON.stringify({ actions: [{ scroll: { cells: [n.target] } }] });
    cells += `<UserObject id="${n.id}" label="${esc('<b>' + n.code + '</b><br>' + n.label)}" link="${esc(link)}"><mxCell parent="${L.id}" style="rounded=1;whiteSpace=wrap;html=1;fontSize=12;fillColor=#fff2cc;strokeColor=#d6b656;strokeWidth=2;fontColor=#333333;dashed=1;" vertex="1">${geo(cx - 75 - L.x, cy - 30 - L.y, 150, 60)}</mxCell></UserObject>`;
    continue;
  }
  const ic = ICONS[n.type]; if (!ic) throw new Error('tipo sem ícone: ' + n.type);
  const [img, w, h] = ic;
  const style = `image;aspect=fixed;html=1;align=center;fontSize=12;image=img/lib/azure2/${img}.svg;labelPerimeter=1;`;
  const g = geo(cx - w / 2 - L.x, cy - h / 2 - L.y, w, h);
  const c = n.contract;
  if (!c) { cells += `<mxCell id="${n.id}" parent="${L.id}" style="${style}" value="${esc(n.label)}" vertex="1">${g}</mxCell>`; continue; }
  // mensagem com contrato: dados no ícone (Edit Data / tooltip) + cartão acima
  const f = c.fields || {};
  const tip = [`v${c.version || 1}${c.exchange ? ' · ' + c.exchange : ''}`, ...Object.entries(f).map(([k, t]) => `${k}: ${t}`)].join('\n');
  const attrs = Object.entries(f).map(([k, t]) => ` ${k.replace(/\W/g, '')}="${esc(t)}"`).join('');
  cells += `<object id="${n.id}" label="${esc(n.label)}" tooltip="${esc(tip).replace(/\n/g, '&#10;')}" version="${c.version || 1}" exchange="${esc(c.exchange || '')}"${attrs}><mxCell parent="${L.id}" style="${style}" vertex="1">${g}</mxCell></object>`;
  const lines = Object.entries(f).map(([k, t]) => `${k}: ${t}`);
  const ch = 44 + lines.length * 14, cw = 190;
  const html = `<b>${n.label}</b> v${c.version || 1}` + (c.exchange ? `<br><font color="#666666">${c.exchange}</font>` : '') + '<hr>' + lines.join('<br>');
  cells += `<mxCell id="${n.id}-card" parent="${L.id}" style="rounded=1;arcSize=6;whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacingLeft=8;spacingTop=4;fontSize=10;fontFamily=Courier New;fillColor=#e1d5e7;strokeColor=#9673a6;" value="${esc(html)}" vertex="1">${geo(cx - cw / 2 - L.x, cy - h / 2 - 40 - ch - L.y, cw, ch)}</mxCell>`;
  edges += `<mxCell id="${n.id}-cardlink" edge="1" parent="${L.id}" source="${n.id}-card" target="${n.id}" style="endArrow=none;dashed=1;html=1;strokeColor=#9673a6;strokeWidth=1;"><mxGeometry relative="1" as="geometry"/></mxCell>`;
}

// 3. setas: from, to, label, exit/entry (r, l, t, b; vazio = livre), points [[x,y]] absolutos, labelPos (-1..1)
const P = { l: [0, .5], r: [1, .5], t: [.5, 0], b: [.5, 1] };
for (const e of S.edges || []) {
  const o = e.exit || (e.down ? '' : 'r'), n = e.entry || (e.down ? 't' : 'l');
  const k = (pre, d) => (P[d] && !(pre === 'exit' && d === 'b')) ? `${pre}X=${P[d][0]};${pre}Y=${P[d][1]};${pre}Perimeter=0;` : '';
  const id = e.id || `${e.from}--${e.to}`;
  const pts = (e.points || []).map(([x, y]) => `<mxPoint x="${x}" y="${y}"/>`).join('');
  edges += `<mxCell id="${id}" edge="1" parent="1" source="${e.from}" target="${e.to}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;${k('exit', o)}${k('entry', n)}strokeColor=light-dark(#8A94A6, #676f7f);strokeWidth=1.25;startSize=8;endArrow=blockThin;endFill=1;endSize=7;${e.dashed ? 'dashed=1;' : ''}"><mxGeometry relative="1" as="geometry">${pts ? `<Array as="points">${pts}</Array>` : ''}</mxGeometry></mxCell>`;
  if (e.label) edges += `<mxCell id="${id}-l" connectable="0" parent="${id}" style="edgeLabel;html=1;align=center;verticalAlign=middle;resizable=0;points=[];fontSize=11;fontColor=#333333;labelBackgroundColor=#f5f5f5;labelBorderColor=#666666;labelPadding=0 4;" value="${esc(e.label)}" vertex="1"><mxGeometry relative="1" x="${e.labelPos ?? (o === 'b' || e.down ? 0.1 : 0)}" as="geometry"><mxPoint as="offset"/></mxGeometry></mxCell>`;
}
// 4. setas grossas ligando as raias principais pelo cabeçalho
if (S.laneArrows !== false) bands.main.forEach((l, i, a) => { if (a[i + 1]) edges += `<mxCell id="flow-${l.id}" edge="1" parent="1" source="${l.id}" target="${a[i + 1].id}" style="html=1;exitX=1;exitY=0;exitDy=${G.laneHeader / 2};exitPerimeter=0;entryX=0;entryY=0;entryDy=${G.laneHeader / 2};entryPerimeter=0;strokeColor=#6c8ebf;strokeWidth=3;endArrow=block;endSize=4;"><mxGeometry relative="1" as="geometry"/></mxCell>`; });

const diagram = `<diagram name="${esc(pageName)}" id="${esc(pageName.toLowerCase().replace(/\W+/g, '-'))}"><mxGraphModel grid="1" gridSize="10" page="0" adaptiveColors="auto"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}${edges}</root></mxGraphModel></diagram>`;
let file = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : '<mxfile host="Electron"></mxfile>';
const re = new RegExp(`<diagram name="${pageName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[\\s\\S]*?</diagram>`);
file = re.test(file) ? file.replace(re, () => diagram) : file.replace('</mxfile>', () => diagram + '</mxfile>');
fs.writeFileSync(outFile, file);
console.log(`ok: página "${pageName}" em ${outFile} (${S.nodes.length} nós, ${(S.edges || []).length} setas)`);
```

### 3.3 `arquiteto-drawio/scripts/example.json`
```json
{
  "title": "Shop: main flow", "refTitle": "Reference flows", "lanes": [
    { "id": "L1", "title": "1. Sign up and login" },
    { "id": "L2", "title": "2. Checkout" },
    { "id": "PAY01", "title": "PAY01: charge the payment provider", "kind": "ref" }
  ], "nodes": [
    { "id": "signup", "lane": "L1", "type": "entry", "col": 0, "row": 0, "label": "POST /users" },
    { "id": "users-api", "lane": "L1", "type": "service", "col": 1, "row": 0, "label": "users-api" },
    { "id": "idp", "lane": "L1", "type": "identity", "col": 1, "row": 1, "label": "keycloak" },
    { "id": "users-db", "lane": "L1", "type": "database", "col": 2, "row": 0, "label": "users-db" },
    { "id": "order", "lane": "L2", "type": "entry", "col": 0, "row": 0, "label": "POST /orders" },
    { "id": "orders-api", "lane": "L2", "type": "service", "col": 1, "row": 0, "label": "orders-api" },
    { "id": "order_placed_event", "lane": "L2", "type": "queue", "col": 2, "row": 0, "label": "order_placed_event", "contract": {
        "version": 1, "exchange": "orders.events", "fields": {
          "orderId": "uuid", "customerId": "uuid", "total": "decimal" } } },
    { "id": "orders-worker", "lane": "L2", "type": "service", "col": 3, "row": 0, "label": "orders-worker" },
    { "id": "pay-ref", "lane": "L2", "type": "ref", "col": 4, "row": 0, "code": "PAY01", "label": "Charges payment", "target": "PAY01" },
    { "id": "orders-db", "lane": "L2", "type": "database", "col": 1, "row": 1, "label": "orders-db" },
    { "id": "p-worker", "lane": "PAY01", "type": "service", "col": 0, "row": 0, "label": "orders-worker" },
    { "id": "p-provider", "lane": "PAY01", "type": "external", "col": 1, "row": 0, "label": "payment-provider" },
    { "id": "p-paid", "lane": "PAY01", "type": "event", "col": 2, "row": 0, "label": "order_paid" }
  ], "edges": [
    { "from": "signup", "to": "users-api", "label": "Registers" },
    { "from": "users-api", "to": "idp", "label": "Creates login", "down": true },
    { "from": "users-api", "to": "users-db", "label": "Saves profile" },
    { "from": "order", "to": "orders-api", "label": "Places order" },
    { "from": "orders-api", "to": "order_placed_event" },
    { "from": "order_placed_event", "to": "orders-worker" },
    { "from": "orders-worker", "to": "pay-ref" },
    { "from": "orders-api", "to": "orders-db", "label": "Saves pending order", "down": true },
    { "from": "p-worker", "to": "p-provider", "label": "Charges card" },
    { "from": "p-provider", "to": "p-paid", "label": "If approved" }
  ]
}
```

## 4. Teste do setup
```bash
cd <pasta-da-skill>/scripts
node board.js example.json /tmp/exemplo.drawio
"<draw.io>" -x -f png -b 20 -o /tmp/exemplo.png /tmp/exemplo.drawio
```
O PNG deve mostrar duas raias azuis ("1. Sign up and login" e "2. Checkout"), um cartão roxo de contrato acima de `order_placed_event`, um bloco amarelo `PAY01` e, embaixo, a raia amarela "PAY01: charge the payment provider". Abra o `.drawio` no draw.io: passe o mouse sobre `order_placed_event` (tooltip com o payload) e clique no link do bloco `PAY01` (leva até a raia de detalhe).

## 5. Como pedir ao agente depois do setup
- "Use a skill arquiteto-drawio para desenhar o módulo de pedidos: entrada `POST /orders`, publica `order_placed_event`..."
- "Adicione ao board um fluxo de referência `MSG01` com retry e DLQ."
- "Exporte o board em PNG e revise sobreposições."
