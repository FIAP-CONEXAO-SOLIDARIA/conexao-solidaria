# Bounded Context Map: Conexão Solidária

> Fase 1 (negócio). Os contextos, agregados e eventos vêm do Event Storming ([`event-storming.md`](event-storming.md)). Os nomes em inglês seguem `CONTEXTO.md`, seção 9.

## Diagrama

![Bounded Context Map](img/context-map.png)

Notação clássica de DDD, gerada com o [Context Mapper](https://contextmapper.org) a partir de [`context-map/conexao-solidaria.cml`](context-map/conexao-solidaria.cml). Em cada ponta da linha: **U** = upstream (fornece), **D** = downstream (consome) e o padrão de integração daquele lado.

| Sigla | Padrão | No nosso caso |
|---|---|---|
| OHS | Open Host Service | Interface estável oferecida a todos (o JWT de Identity; as APIs do Keycloak e do gateway) |
| PL | Published Language | Formato público e documentado (claims do JWT: id e role) |
| CF | Conformist | Campaigns e Donations aceitam o JWT como ele vem, sem traduzir |
| ACL | Anticorruption Layer | Camada que traduz o modelo externo (Keycloak, gateway) para o nosso |
| P | Partnership | Campaigns e Donations evoluem juntos, trocando eventos nos dois sentidos |

Para regerar a imagem (Java 17+ e Graphviz): `cm generate -i docs/negocio/context-map/conexao-solidaria.cml -g context-map -o docs/negocio/img` com o [Context Mapper CLI](https://github.com/ContextMapper/context-mapper-cli) e renomear a saída para `context-map.png` (descarte o `.svg`: a pasta `img/` guarda só PNG).

Cada contexto por dentro (propósito, mensagens, linguagem e decisões) está em [Bounded Contexts](bounded-context.md) (Bounded Context Canvas).

## Contextos

| Contexto | Tipo | Responsabilidade | Agregado | Read models |
|---|---|---|---|---|
| Identidade e Acesso (`Identity`) | Generic | Cadastro e login no Keycloak (e-mail único, Google), CPF do doador (informado na primeira doação, único e imutável), convite de gestor e emissão do JWT com a role | `User` | — |
| Campanhas (`Campaigns`) | Core | Ciclo de vida da campanha (criar, editar, ativar, inativar, pausar, retomar, concluir, cancelar) e total arrecadado | `Campaign` | `ListTransparencyPanelCampaigns`, `GetCampaignDetails`, `ListManagerCampaigns`, `ListExpiredActiveCampaigns`, `GetCampaignDonationStatus` |
| Doações (`Donations`) | Core | Intenção de doação, pagamento (Pix e Cartão), recusa e estorno | `Donation` | `MyDonations`, `ListPaidDonationsByCampaign` |

## Relacionamentos

### 1. Identity → Campaigns e Donations (OHS / Published Language)
- **Identity é upstream** dos dois contextos core. Ele publica uma linguagem estável: o **JWT** com o id do usuário e a role (`GestorONG` ou `Doador`).
- Campaigns usa a role para liberar a gestão só para `GestorONG`. Donations usa o id do doador para registrar a doação e filtrar "Minhas Doações".
- Identity também publica **CPF do Doador Informado** (mensagem `donor_profile_updated` com id, nome e CPF). Donations guarda uma cópia local do doador e recusa a intenção de quem ainda não informou o CPF.
- Os contextos core **não guardam senha nem dados de login**. Eles só confiam no token.

### 2. Campaigns → Donations (status da campanha)
- **Campaigns é upstream**: decide se a campanha aceita doação.
- Donations precisa dessa informação para aceitar ou recusar a intenção (RF5). Ele consulta o status (`GetCampaignDonationStatus`) e acompanha os eventos de mudança de status.
- **Campanha Cancelada** também dispara, em Donations, o estorno das doações pagas.

### 3. Donations → Campaigns (total arrecadado)
- **Donations é upstream** do total: só ele sabe quando o pagamento foi aprovado ou estornado.
- **Doação Recebida** faz Campaigns somar o valor (`UpdateTotalRaised`) e atualizar o Painel de Transparência. **Doação Estornada** atualiza a indicação de estorno nas campanhas canceladas.
- Campaigns nunca altera doações, e Donations nunca altera o total diretamente: cada um muda só o próprio agregado.

> Os itens 2 e 3 formam uma dependência nos dois sentidos, mas cada lado só lê o que o outro publica. Como os dois contextos são do mesmo time, a relação entre as equipes é de **Partnership**.

### 4. Sistemas externos (Anticorruption Layer)
- **Keycloak**: tem as páginas de cadastro e login (com o nosso tema e login com Google), guarda as credenciais e emite o token. Identity conversa com ele por uma camada de tradução, para que o domínio fale em `User` e `Doador`, não no modelo do Keycloak.
- **Gateway de Pagamento (simulado)**: cobra e estorna. Donations traduz as respostas do gateway (aprovado, recusado, Pix expirado, estornado) para os status da doação (`Received`, `Declined`, `Refunded`).

## Linguagem publicada (eventos entre contextos)

| Evento | Publicado por | Consumido por | Efeito |
|---|---|---|---|
| CPF do Doador Informado | Identity | Donations | Doador passa a poder doar (cópia local com id, nome e CPF) |
| Campanha Ativada / Retomada | Campaigns | Donations | Campanha volta a aceitar doação |
| Campanha Pausada / Inativada | Campaigns | Donations | Campanha deixa de aceitar doação |
| Campanha Concluída | Campaigns | Donations | Campanha deixa de aceitar doação (estado final) |
| Campanha Cancelada | Campaigns | Donations | Deixa de aceitar doação e dispara o estorno das doações pagas |
| Doação Recebida | Donations | Campaigns | Soma no total arrecadado e atualiza o painel |
| Doação Estornada | Donations | Campaigns | Atualiza o painel da campanha cancelada (indicação de estorno) |

Como cada evento vira mensagem no broker é decisão da Fase 2 (arquitetura).
