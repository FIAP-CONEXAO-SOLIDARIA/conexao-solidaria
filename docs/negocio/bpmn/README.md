# BPMN: Conexão Solidária

Visão de **negócio** (escrita como uma pessoa de negócio escreveria): raias por papel, sem detalhes de arquitetura. A parte assíncrona (fila, Worker, segunda conferência da campanha, webhook) fica na Fase 2.

- Arquivo: [`conexao-solidaria.bpmn`](conexao-solidaria.bpmn) (abre no Camunda Modeler ou em demo.bpmn.io)
- Imagem: [`../img/bpmn-conexao-solidaria.png`](../img/bpmn-conexao-solidaria.png)

![BPMN](../img/bpmn-conexao-solidaria.png)

## Pools
1. **Doação**: Doador + Plataforma.
2. **Gateway de Pagamento (simulado)**: cobrança e estorno.
3. **Ciclo de Vida da Campanha**: Gestor ONG + Plataforma.

## Legenda de cores
| Cor | Significado |
|---|---|
| 🟢 Verde | Início do processo e final de sucesso |
| 🔴 Vermelho | Final negativo (recusa) |
| 🔵 Azul | Tarefa feita por uma pessoa (Doador, Gestor ONG) |
| 🟠 Laranja | Evento de negócio (o mesmo do Event Storming) e prazos |
| ⚪ Sem cor | Tarefa automática da plataforma e decisões |

**Raias (fundo):** 🔵 Doador · 🟢 Gestor ONG · 🟠 Plataforma · 🟣 Gateway de Pagamento (sistema externo)

Para editar com o agente, use a skill `bpmn` (Miragon bpmn-cli, `.agents/skills/bpmn`).
