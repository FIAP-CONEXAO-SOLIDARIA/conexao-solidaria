# Fase 1: negócio

Artefatos de negócio da Conexão Solidária e as ferramentas usadas em cada um.

| Artefato | O que mostra | Ferramenta |
|---|---|---|
| [Event Storming](event-storming.md) | Eventos, comandos, read models, agregados, regras Given-When-Then e hotspots | [Qlerify](https://app.qlerify.com/workflow/06c6cdfd-1fbd-4e59-84e7-981e6d9e91cd/78d764ff-f6d8-4ca2-9b4e-54f5308b4807?selectedTab=0) |
| [BPMN](bpmn/README.md) | Processos de Doação e Ciclo de Vida da Campanha (visão de negócio) | Camunda Modeler / bpmn.io + Miragon bpmn-cli |
| [Mapa de contextos](mapa-de-contextos.md) | Como os bounded contexts se relacionam (U/D, OHS, ACL, Partnership) | [Context Mapper](https://contextmapper.org) |
| [Bounded Context Canvas](bounded-context-canvas.md) | Cada contexto por dentro | Modelo [DDD Crew](https://github.com/ddd-crew/bounded-context-canvas) |

## Qlerify (fonte do Event Storming)

O Event Storming foi modelado no **Qlerify**, ferramenta de modelagem de domínio assistida por IA. O quadro de lá é a **fonte**; o [`event-storming.md`](event-storming.md) e a imagem [`img/event-storming-board.png`](img/event-storming-board.png) são exportações dele.

- **Quadro interativo:** [abrir no Qlerify](https://app.qlerify.com/workflow/06c6cdfd-1fbd-4e59-84e7-981e6d9e91cd/78d764ff-f6d8-4ca2-9b4e-54f5308b4807?selectedTab=0) (pede login com acesso ao projeto)
- **Projeto:** Conexao Solidaria (`06c6cdfd-1fbd-4e59-84e7-981e6d9e91cd`)
- **Workflow:** `solidario` (`78d764ff-f6d8-4ca2-9b4e-54f5308b4807`)
- **Spec completa (export oficial):** [`qlerify-domain-model.json`](../../qlerify-domain-model.json), na raiz do repositório, enviada pelo botão *Push spec to GitHub* do Qlerify. Tem todos os eventos, comandos, read models, critérios Given-When-Then, decisões e cartões de hotspot com as respostas. Não mova o arquivo: o Qlerify grava sempre nesse caminho.
- **Conteúdo:** 6 raias, 5 fases, 3 bounded contexts, eventos com comandos e 7 read models, e todos os hotspots resolvidos

Ao mudar o quadro no Qlerify, dê um novo *Push spec to GitHub* e atualize também o `event-storming.md` e regere a imagem com `python3 tools/event-storming-board.py`.
