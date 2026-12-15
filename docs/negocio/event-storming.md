# Event Storming: Conexão Solidária

> Exportado do Qlerify em 2026-12-02 (projeto "Conexao Solidaria", workflow `solidario`, id `78d764ff-f6d8-4ca2-9b4e-54f5308b4807`).
> O quadro de negócio está em português; o que vira código está em inglês (ver `CONTEXTO.md`, seção 9).
> As decisões e os motivos de cada regra estão em `CONTEXTO.md`, seção 6.

**Spec completa (export do Qlerify):** [`qlerify/qlerify-domain-model.json`](qlerify/qlerify-domain-model.json) · **Quadro interativo no Qlerify:** [abrir o workflow `solidario`](https://app.qlerify.com/workflow/06c6cdfd-1fbd-4e59-84e7-981e6d9e91cd/78d764ff-f6d8-4ca2-9b4e-54f5308b4807?selectedTab=0)

## Quadro

[![Quadro de Event Storming](img/event-storming-board.png)](img/event-storming-board.png)

Clique na imagem para ampliar.

Cada raia é um ator; o tempo corre da esquerda para a direita. Em cada passo: 🟩 read model (o que o ator vê antes de agir) → 🟦 comando → 🟧 evento, com a etiqueta 🟨 do agregado e do bounded context. 🟪 losangos são decisões, 🟥 marca hotspots já resolvidos e ⬜ cinza é fora do MVP.

O quadro é gerado por [`tools/event-storming-board.py`](../../tools/event-storming-board.py) com as posições do Qlerify. Ao mudar o quadro lá, atualize os dados no script e rode `python3 tools/event-storming-board.py`.

## 1. Visão geral

**Raias (atores):**

| Raia | Tipo |
|---|---|
| Visitante (anônimo) | Pessoa sem login (não é role) |
| Doador | Pessoa (role `Doador`) |
| Gestor ONG | Pessoa (role `GestorONG`) |
| [Sistema] Plataforma (API) | Sistema |
| [Sistema] Worker de Doações | Sistema |
| [Externo] Gateway de Pagamento (simulado) | Sistema externo |

**Fases:** 1. Acesso · 2. Campanha · 3. Doação · 4. Transparência · 5. Encerramento.

**Bounded contexts:**

| Contexto (código) | Tipo | Agregado | Serviço previsto |
|---|---|---|---|
| Identidade e Acesso (`Identity`) | Generic | `User` | Keycloak (cadastro, login, Google) + `identity-api` (CPF e convite de gestor) |
| Campanhas (`Campaigns`) | Core | `Campaign` (+ painel público como read model) | API de Campanhas |
| Doações (`Donations`) | Core | `Donation` | API que recebe a intenção + Worker |

Relações entre os contextos: [Bounded Context Map](bounded-context-map.md). Cada contexto por dentro: [Bounded Contexts](bounded-context.md) (Bounded Context Canvas).

## 2. Fluxo principal

```mermaid
flowchart LR
  subgraph Acesso
    A1[Gestor ONG Provisionado<br/>realm import] --> A2[Gestor ONG Convidado] --> A3[Doador Cadastrado] --> A4[Usuário Autenticado]
  end
  subgraph Campanha
    C1[Campanha Criada] --> C2[Campanha Editada] --> C3[Campanha Ativada]
    C2 -.-> C0[Nota de Atualização<br/>fora do MVP]
    C3 --> C4[Campanha Inativada]
    C3 --> C5[Campanha Pausada] --> C6[Campanha Retomada]
  end
  subgraph Doação
    D0{Doador já<br/>tem CPF?} -- Não --> DC[CPF do Doador Informado] --> D1
    D0 -- Sim --> D1[Intenção de Doação Registrada] --> D2{Campanha ainda<br/>está ativa?}
    D2 -- Não --> D3[Doação Rejeitada]
    D2 -- Sim --> D4[Pagamento Solicitado] --> D5{Pagamento<br/>aprovado?}
    D5 -- Não / Pix expirado --> D6[Pagamento Recusado]
    D5 -- Sim --> D7[Doação Recebida] --> D8[Valor Arrecadado Atualizado]
    D7 --> D9[Minhas Doações Consultadas]
  end
  subgraph Transparência
    T1[Painel de Transparência Atualizado] --> T2[Painel de Transparência Consultado]
  end
  subgraph Encerramento
    E0{Como a campanha<br/>termina?}
    E0 -- Objetivo cumprido --> E1[Campanha Concluída]
    E0 -- DataFim atingida --> E2[Prazo da Campanha Encerrado] --> E1
    E0 -- Cancelamento --> E3[Campanha Cancelada] --> E5[Estorno Solicitado<br/>gateway] --> E4[Doação Estornada]
  end
  A4 --> C1
  C3 --> D0
  D8 --> T1
  T2 --> E0
```

## 3. Eventos, comandos e read models

### Identidade e Acesso (`Identity`, agregado `User`)

| Evento | Raia | Comando | Read model |
|---|---|---|---|
| Gestor ONG Provisionado (realm import) | [Sistema] Plataforma | `ProvisionInitialManager` | — |
| Gestor ONG Convidado | Gestor ONG | `InviteManager` | — |
| Doador Cadastrado | Doador | `RegisterDonor` | — |
| Usuário Autenticado | Doador | `AuthenticateUser` | — |
| CPF do Doador Informado | Doador | `ProvideDonorCpf` | — |

### Campanhas (`Campaigns`, agregado `Campaign`)

| Evento | Raia | Comando | Read model |
|---|---|---|---|
| Campanha Criada | Gestor ONG | `CreateCampaign` | — |
| Campanha Editada | Gestor ONG | `EditCampaign` | `GetCampaignDetails` |
| Campanha Ativada | Gestor ONG | `ActivateCampaign` | `GetCampaignDetails`, `ListManagerCampaigns` |
| Campanha Inativada | Gestor ONG | `DeactivateCampaign` | `GetCampaignDetails`, `ListManagerCampaigns` |
| Campanha Pausada | Gestor ONG | `PauseCampaign` | `GetCampaignDetails`, `ListManagerCampaigns` |
| Campanha Retomada | Gestor ONG | `ResumeCampaign` | `GetCampaignDetails`, `ListManagerCampaigns` |
| Nota de Atualização Publicada (fora do MVP) | Gestor ONG | `PublishUpdateNote` | — |
| Valor Arrecadado Atualizado | [Sistema] Worker | `UpdateTotalRaised` | — |
| Painel de Transparência Atualizado | [Sistema] Worker | — (projeção) | — |
| Painel de Transparência Consultado | Visitante | — (consulta) | `ListTransparencyPanelCampaigns` |
| Prazo da Campanha Encerrado | [Sistema] Plataforma | `CloseExpiredCampaign` | `ListExpiredActiveCampaigns` |
| Campanha Concluída | Gestor ONG | `CompleteCampaign` | `GetCampaignDetails`, `ListManagerCampaigns` |
| Campanha Cancelada | Gestor ONG | `CancelCampaign` | `GetCampaignDetails`, `ListManagerCampaigns` |

### Doações (`Donations`, agregado `Donation`)

| Evento | Raia | Comando | Read model |
|---|---|---|---|
| Intenção de Doação Registrada | Doador | `RegisterDonationIntent` | `ListTransparencyPanelCampaigns`, `GetCampaignDetails` |
| Pagamento Solicitado | [Externo] Gateway | `RequestPayment` | `GetCampaignDonationStatus` |
| Pagamento Recusado | [Externo] Gateway | `DeclinePayment` | — |
| Doação Rejeitada | [Sistema] Worker | `RejectDonation` | — |
| Doação Recebida | [Sistema] Worker | `ConfirmPayment` | — |
| Minhas Doações Consultadas | Doador | — (consulta) | `MyDonations` |
| Estorno Solicitado | [Externo] Gateway | `RequestRefund` | `ListPaidDonationsByCampaign` |
| Doação Estornada | [Sistema] Worker | `ConfirmRefund` | `ListPaidDonationsByCampaign` |

## 4. Entidades

| Entidade | Campos |
|---|---|
| `User` | `id` (= id do usuário no Keycloak), `fullName`, `email` (único), `cpf` (validado, único, informado uma vez só), `role` (`Doador` \| `GestorONG`). Senha só no Keycloak |
| `Campaign` | `id`, `title`, `description`, `startDate`, `endDate`, `financialGoal`, `status` (`Inactive`, `Active`, `Paused`, `Completed`, `Cancelled`), `totalRaised`, `coverImageUrl`, `closingReason` |
| `Donation` | `id`, `campaignId`, `donorId`, `amount` (≥ R$ 1,00), `paymentMethod` (`Pix` \| `Card`), `status` (`Pending`, `Received`, `Declined`, `Rejected`, `Refunded`), `gatewayTransactionId`, `createdAt` |

## 5. Regras de negócio (Given-When-Then)

### Acesso
- Cadastro de doador (nas páginas do Keycloak) com nome, e-mail e senha, ou com a conta Google, cria usuário com role `Doador`; a senha é guardada só como hash, no Keycloak.
- E-mail já cadastrado é recusado. O cadastro público nunca gera `GestorONG`.
- **CPF do Doador Informado:** o CPF é pedido uma única vez, na primeira doação, se o doador ainda não tiver. CPF com formato ou dígito verificador inválido é recusado; CPF já usado por outra conta é recusado. Depois de informado, o CPF não muda (correção só pelo suporte).
- O primeiro `GestorONG` vem no import do realm, com senha temporária. Novos gestores são convidados por e-mail.
- Login válido gera JWT com a role. Visitante sem JWT acessa o painel (200); sem JWT, doar ou gerenciar retorna 401; `Doador` tentando gerenciar campanha recebe 403.

### Campanha
- Nasce `Active` por padrão; pode ser criada `Inactive`. `endDate` no passado é recusada; `financialGoal` ≤ 0 é recusada.
- Imagem de capa opcional (JPG, PNG ou WebP, até 5 MB); sem imagem, o painel mostra uma imagem padrão.
- **Edição:** R1 sem doações = livre. R2 com doações, título, descrição e imagem editáveis com motivo e histórico. R3 com doações, meta só aumenta (nunca abaixo do arrecadado), `endDate` só prorroga, `startDate` fixa depois do início. R4 status nunca muda pela edição.
- **Ativar:** `Inactive` → `Active`, com `endDate` no futuro.
- **Inativar:** só `Active` **sem** doações; some do painel.
- **Pausar:** `Active` (com ou sem doações) → `Paused`; continua no painel com indicação, não aceita doação. **Retomar** exige `endDate` no futuro.
- **Concluir:** pelo gestor a qualquer momento (com motivo, com qualquer percentual da meta) ou automaticamente ao atingir `endDate` (motivo "Data fim atingida").
- **Cancelar:** `Active`, `Paused` ou `Inactive`, com motivo; o estorno de cada doação paga é solicitado automaticamente ao gateway; quando ele confirma, a doação fica `Refunded` (uma única vez).
- `Completed` e `Cancelled` são estados finais.

### Doação
- Doador sem CPF → intenção recusada; a tela pede o CPF (CPF do Doador Informado) e a doação segue.
- Doador autenticado com CPF, campanha `Active` dentro do período, `amount` ≥ R$ 1,00 e `paymentMethod` `Pix` ou `Card` → intenção registrada, doação `Pending`.
- Campanha `Paused`, `Inactive`, `Completed`, `Cancelled` ou fora do período → intenção recusada.
- Antes de cobrar, a campanha é conferida de novo; se não aceita mais doação → `Rejected`, nada é cobrado.
- Pix gera QR Code com validade de **30 minutos**; cartão é tokenizado. Nunca se guarda número de cartão nem CVV.
- Cartão recusado ou Pix expirado → `Declined`, não soma.
- Pagamento aprovado → `Received`, soma em `totalRaised`. Confirmação repetida não soma de novo. A campanha continua aceitando doações depois de 100% da meta.
- O doador vê só as próprias doações em `MyDonations`.

### Transparência
- Sem filtro, o painel lista `Active` e `Paused`, com título, meta, total arrecadado e imagem.
- Com filtro de encerradas, lista `Completed` e `Cancelled` com o total final (nas canceladas, indicando o estorno).
- `Inactive` nunca aparece.

## 6. Extensões ao enunciado (justificar no vídeo/ADR)

- Status `Inactive` e `Paused`, além de `Active`, `Completed` e `Cancelled`.
- Cadastro nas páginas do Keycloak (com login Google) e CPF pedido na primeira doação, não no cadastro (o RF3 pede CPF no cadastro). Ver [ADR 0001](../arquitetura/adr/0001-keycloak-identidade.md).
- O painel mostra `Paused` por padrão e tem filtro de encerradas (o RF4 fala só em `Ativa`).
- Pagamento simulado (Pix e Cartão) com estorno; o RF5 fala só em intenção.
- A API publica `IntencaoDoacaoRegistradaEvent` no broker; "Doação Recebida" significa pagamento aprovado (o enunciado cita `DoacaoRecebidaEvent` apenas como exemplo).
