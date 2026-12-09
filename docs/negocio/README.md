# Fase 1: negócio

Artefatos de negócio da Conexão Solidária e as ferramentas usadas em cada um.

| Artefato | O que mostra | Ferramenta |
|---|---|---|
| [Event Storming](event-storming.md) | Eventos, comandos, read models, agregados, regras Given-When-Then e hotspots | [Qlerify](https://app.qlerify.com/workflow/06c6cdfd-1fbd-4e59-84e7-981e6d9e91cd/78d764ff-f6d8-4ca2-9b4e-54f5308b4807?selectedTab=0) |
| [BPMN](bpmn/README.md) | Processos de Doação e Ciclo de Vida da Campanha (visão de negócio) | Camunda Modeler / bpmn.io + Miragon bpmn-cli |
| [Bounded Contexts](bounded-context.md) | Cada contexto por dentro (um Bounded Context Canvas por contexto) | Modelo [DDD Crew](https://github.com/ddd-crew/bounded-context-canvas) |
| [Bounded Context Map](bounded-context-map.md) | Como os bounded contexts se relacionam (U/D, OHS, ACL, Partnership) | [Context Mapper](https://contextmapper.org) |

## Estrutura da pasta

| Caminho | Conteúdo |
|---|---|
| [`event-storming.md`](event-storming.md) | Event Storming exportado do Qlerify |
| [`bounded-context.md`](bounded-context.md) | Bounded Context Canvas dos 3 contextos |
| [`bounded-context-map.md`](bounded-context-map.md) | Bounded Context Map (relações entre os contextos) |
| [`bpmn/`](bpmn/README.md) | Processos em BPMN (`.bpmn`) e legenda |
| [`context-map/`](context-map/conexao-solidaria.cml) | Fonte `.cml` do Bounded Context Map (Context Mapper) |
| `qlerify/` | Spec bruta do Qlerify ([`qlerify-domain-model.json`](qlerify/qlerify-domain-model.json)) |
| `img/` | Imagens, só em PNG |

As imagens de `img/` são geradas: o quadro do Event Storming por [`tools/event-storming-board.py`](../../tools/event-storming-board.py), os canvases por [`tools/bounded-context-canvas.py`](../../tools/bounded-context-canvas.py) e o mapa pelo Context Mapper (ver [`bounded-context-map.md`](bounded-context-map.md)). O PNG do BPMN (`bpmn-conexao-solidaria.png`) é a imagem do `bpmn/conexao-solidaria.bpmn` e deve ser regerado quando o processo mudar.

## Qlerify (fonte do Event Storming)

O Event Storming foi modelado no **Qlerify**, ferramenta de modelagem de domínio assistida por IA. O quadro de lá é a **fonte**; o [`event-storming.md`](event-storming.md) e a imagem [`img/event-storming-board.png`](img/event-storming-board.png) são exportações dele.

- **Quadro interativo:** [abrir no Qlerify](https://app.qlerify.com/workflow/06c6cdfd-1fbd-4e59-84e7-981e6d9e91cd/78d764ff-f6d8-4ca2-9b4e-54f5308b4807?selectedTab=0) (pede login com acesso ao projeto)
- **Projeto:** Conexao Solidaria (`06c6cdfd-1fbd-4e59-84e7-981e6d9e91cd`)
- **Workflow:** `solidario` (`78d764ff-f6d8-4ca2-9b4e-54f5308b4807`)
- **Spec completa (export oficial):** [`qlerify/qlerify-domain-model.json`](qlerify/qlerify-domain-model.json), enviada pelo botão *Push spec to GitHub* do Qlerify. Tem todos os eventos, comandos, read models, critérios Given-When-Then, decisões e cartões de hotspot com as respostas. Ao dar um novo *Push spec to GitHub* no Qlerify, informe o caminho `docs/negocio/qlerify/qlerify-domain-model.json`; se ele gravar na raiz, mova o arquivo para cá.
- **Conteúdo:** 6 raias, 5 fases, 3 bounded contexts, eventos com comandos e 7 read models, e todos os hotspots resolvidos

Ao mudar o quadro no Qlerify, dê um novo *Push spec to GitHub* e atualize também o `event-storming.md` e regere a imagem com `python3 tools/event-storming-board.py`.
