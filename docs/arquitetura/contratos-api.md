# Contratos da API usados pelo frontend

Este documento diz **o que o backend precisa responder** para as telas funcionarem. Ele nasce junto com as telas: a cada tela nova, os endpoints que ela usa entram aqui.

- **Fonte no código:** os tipos ficam em [`frontend/projects/web/src/app/core/models/`](../../frontend/projects/web/src/app/core/models/) (um `*.model.ts` por bounded context) e os mocks que respondem igual ao backend, em [`core/mocks/`](../../frontend/projects/web/src/app/core/mocks/). Se mudar um contrato, mude os três: este documento, o model e o handler do mock.
- **Nomes** em inglês, conforme a seção 9 do [`CONTEXTO.md`](../../CONTEXTO.md). JSON em `camelCase`.
- **Datas** em ISO 8601, UTC (ex.: `2027-03-12T02:59:59Z`). O frontend mostra no fuso de Brasília.
- **Dinheiro** em número decimal, em reais (ex.: `32400.5`).
- **Prefixo:** todas as rotas ficam sob `/api` (o gateway roteia para cada serviço).
- **Erros** em *Problem Details* (RFC 9457), com `Content-Type: application/problem+json` e `detail` em português, pronto para mostrar na tela: 400 entrada inválida, 401 sem token, 403 sem permissão, 404 não encontrado, 409 conflito.

Quando as APIs existirem, este documento pode virar um OpenAPI gerado pelo backend.

## Campaigns

### `GET /api/campaigns/transparency-panel`

Read model `ListTransparencyPanelCampaigns` (RF4). **Público**, sem token.

| Parâmetro | Onde | Valores | Padrão |
|---|---|---|---|
| `scope` | query | `ongoing` (status `Active` e `Paused`) ou `closed` (`Completed` e `Cancelled`) | `ongoing` |

`Inactive` nunca aparece. Resposta `200`, lista de `TransparencyPanelCampaign`:

| Campo | Tipo | Observação |
|---|---|---|
| `id` | string (UUID) | |
| `title` | string | |
| `description` | string | |
| `coverImageUrl` | string \| null | Imagem de capa opcional; `null` mostra a imagem padrão |
| `status` | `Active` \| `Paused` \| `Completed` \| `Cancelled` | |
| `financialGoal` | number | |
| `totalRaised` | number | Soma das doações **recebidas** (pagamento aprovado), atualizada pelo Worker |
| `startDate` | string (ISO) | |
| `endDate` | string (ISO) | |
| `acceptsDonations` | boolean | `true` só se `Active` e `startDate ≤ agora ≤ endDate`. A regra fica no backend |
| `closingReason` | string \| null | Só em `Completed`/`Cancelled` (ex.: "Data fim atingida") |

```json
[
  {
    "id": "6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c01",
    "title": "Material escolar para 2027",
    "description": "Cadernos, mochilas e livros para 320 crianças iniciarem o ano letivo.",
    "coverImageUrl": "https://…/material-escolar.webp",
    "status": "Active",
    "financialGoal": 50000,
    "totalRaised": 32400,
    "startDate": "2026-12-01T03:00:00Z",
    "endDate": "2027-03-12T02:59:59Z",
    "acceptsDonations": true,
    "closingReason": null
  }
]
```

**Usado por:** Painel de Transparência (faixa de cards, destaque e aba "Encerradas"). O painel busca de novo a cada 30 s para mostrar o total atualizado pelo Worker.

### `GET /api/campaigns/transparency-panel/summary`

Números do topo do painel. **Público**, sem token. Resposta `200`:

| Campo | Tipo | Observação |
|---|---|---|
| `totalRaised` | number | Soma do `totalRaised` de todas as campanhas do painel (em andamento e encerradas) |
| `donationsCount` | number | Quantidade de doações recebidas. Campaigns pode manter o contador ao consumir o evento de valor arrecadado |
| `ongoingCampaigns` | number | Campanhas `Active` e `Paused` |

```json
{ "totalRaised": 186100, "donationsCount": 1248, "ongoingCampaigns": 6 }
```

**Usado por:** Painel de Transparência (topo).

### `GET /api/campaigns/{id}`

Read model `GetCampaignDetails`. **Público**, sem token. Resposta `200`: os mesmos campos de `TransparencyPanelCampaign` e mais:

| Campo | Tipo | Observação |
|---|---|---|
| `donationsCount` | number | Doações recebidas nesta campanha |

Erros: `404` se a campanha não existe ou está `Inactive` (o público não vê campanha inativa nem pelo id).

**Usado por:** Detalhe da campanha (`/campanhas/:id`).

## Campaigns: gestão (`GestorONG`)

Rotas da área de gestão. Exigem `Authorization: Bearer <JWT>` com a role `GestorONG` (RF1): sem token `401`, com outra role `403`.

### `GET /api/management/campaigns`

Read model `ListManagerCampaigns`: **todas** as campanhas, inclusive `Inactive`, da mais nova (pela `startDate`) para a mais antiga. Resposta `200`: lista de `ManagerCampaign`.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | string (UUID) | |
| `title` | string | |
| `coverImageUrl` | string \| null | |
| `status` | `Inactive` \| `Active` \| `Paused` \| `Completed` \| `Cancelled` | |
| `financialGoal` | number | |
| `totalRaised` | number | Doações recebidas; na cancelada, o total no momento do cancelamento |
| `refundedTotal` | number | Soma estornada no cancelamento; `0` nos outros casos |
| `hasReceivedDonations` | boolean | Já recebeu doação paga: decide se pode inativar e as regras de edição R2/R3 |
| `startDate`, `endDate` | string (ISO 8601) | |
| `closingReason` | string \| null | Motivo da conclusão ou do cancelamento |

**Usado por:** Gestão de campanhas (`/gestao/campanhas`).

### `POST /api/management/campaigns`

Comando `CreateCampaign` (RF2). Corpo JSON:

| Campo | Tipo | Regra |
|---|---|---|
| `title` | string | Obrigatório, até 120 caracteres |
| `description` | string | Obrigatório, até 2000 caracteres |
| `financialGoal` | number | Maior que zero |
| `startDate` | string (ISO 8601) | Início do dia em Brasília (ex.: `2027-02-01T03:00:00.000Z`) |
| `endDate` | string (ISO 8601) | Fim do dia em Brasília (ex.: `2027-07-01T02:59:59.000Z`); **não pode estar no passado** nem antes do início |
| `status` | `Active` \| `Inactive` | Publicar agora ou deixar guardada (a tela começa em `Active`) |
| `coverImageUrl` | string \| null | URL devolvida pelo upload abaixo; `null` usa a capa padrão |

Resposta `201` com a `ManagerCampaign` criada (`totalRaised` 0). Erros: `400` com o `detail` da regra que falhou (ex.: "A data de fim não pode estar no passado.").

**Usado por:** Nova campanha (`/gestao/campanhas/nova`).

### `POST /api/management/cover-images`

Upload da imagem de capa, `multipart/form-data` com o campo `file`. Aceita JPG, PNG ou WebP até 5 MB. Resposta `201`: `{ "url": "https://..." }`, a URL pública que vai no `coverImageUrl`. Erros: `400` tipo ou tamanho inválido. Onde a imagem fica guardada (blob/MinIO) vai para um ADR.

A tela só envia a imagem ao salvar a campanha, então uma imagem escolhida e trocada antes de salvar não vira upload.

### `POST /api/management/campaigns/{id}/{action}`

Muda o status da campanha. Resposta `200` com a `ManagerCampaign` atualizada.

| `action` | Comando | De | Para | Corpo |
|---|---|---|---|---|
| `activate` | `ActivateCampaign` | `Inactive` | `Active` | — |
| `deactivate` | `DeactivateCampaign` | `Active` **sem doações** | `Inactive` | — |
| `pause` | `PauseCampaign` | `Active` | `Paused` | — |
| `resume` | `ResumeCampaign` | `Paused` (com `endDate` no futuro) | `Active` | — |
| `complete` | `CompleteCampaign` | `Active`, `Paused` | `Completed` | `{ "reason": "..." }` |
| `cancel` | `CancelCampaign` | `Active`, `Paused`, `Inactive` | `Cancelled` | `{ "reason": "..." }` |

- `reason` é obrigatório em `complete` e `cancel` (até 500 caracteres) e vira o `closingReason`.
- `cancel` dispara o **estorno automático** de todas as doações pagas (evento "Doação Estornada"); a resposta já traz o `refundedTotal`.
- Erros: `400` sem motivo; `404` campanha ou ação inexistente; `409` quando a regra não deixa (status mudou, campanha com doações não pode ser inativada, `endDate` já passou ao retomar). O `detail` vem pronto para a tela, ex.: "Campanha com doações não pode ser inativada. Pause, conclua ou cancele."

**Usado por:** Gestão de campanhas (botões Ativar, Inativar, Pausar, Retomar, Concluir e Cancelar).

## Identity (perfil do doador)

Login, cadastro e senha ficam no Keycloak (ver [ADR 0001](adr/0001-keycloak-identidade.md)). Estas rotas exigem `Authorization: Bearer <JWT>` com a role `Doador`; o doador é o `sub` do token. Sem token: `401`.

### `GET /api/donors/me`

Perfil do doador logado. Resposta `200`:

| Campo | Tipo | Observação |
|---|---|---|
| `id` | string | `sub` do JWT |
| `fullName` | string | |
| `email` | string | |
| `maskedCpf` | string \| null | Ex.: `***.982.247-**`. `null` se ainda não informou: o painel de doação pede o CPF |

O CPF completo nunca volta para o navegador.

### `PUT /api/donors/me`

Comando `ProvideDonorCpf`, só na primeira doação. Corpo:

```json
{ "cpf": "52998224725" }
```

`cpf` com só os 11 dígitos. Resposta `200` com o perfil atualizado. A API publica `donor_profile_updated` para Donations.

| Erro | Quando | `detail` (exemplo) |
|---|---|---|
| `400` | Formato ou dígitos verificadores inválidos | "CPF inválido. Confira os números digitados." |
| `409` | CPF já usado por outra conta | "Este CPF já está ligado a outra conta. Fale com a ONG." |
| `409` | O doador já tinha CPF (não pode alterar) | "O CPF já foi informado e não pode ser alterado. Fale com a ONG." |

**Usado por:** painel de doação do Detalhe da campanha (campo CPF).

## Donations

### `POST /api/donations`

Comando `RegisterDonationIntent` (RF5). Exige token com a role `Doador`; o doador vem do JWT. Corpo:

| Campo | Tipo | Observação |
|---|---|---|
| `campaignId` | string | |
| `amount` | number | Em reais, mínimo de `1.00` |
| `paymentMethod` | `Pix` \| `Card` | Os dados do cartão **não** vão aqui: são pedidos na tela de pagamento |

```json
{ "campaignId": "6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c02", "amount": 50, "paymentMethod": "Pix" }
```

Resposta **`202 Accepted`** com `Location: /api/donations/{id}`: a intenção foi publicada no broker e ainda não soma no total.

```json
{ "id": "8b3e957f-0e01-4f70-a858-6c9488bb99bf", "status": "Pending" }
```

| Erro | Quando |
|---|---|
| `400` | Valor abaixo de R$ 1,00 ou método inválido |
| `401` | Sem token |
| `404` | Campanha não existe |
| `409` | Campanha não aceita doação agora, ou o doador ainda não informou o CPF |

**Usado por:** painel de doação do Detalhe da campanha. Depois do `202`, o app vai para `/doacoes/{id}/pagamento`, que acompanha o pagamento em `GET /api/donations/{id}`.

### `GET /api/donations`

Read model `MyDonations`: as doações do doador logado (o id vem do JWT), da mais nova para a mais antiga. Sem paginação no MVP. Os números do topo (total doado, doações recebidas, campanhas apoiadas) são calculados no front a partir desta lista, contando só `Received`.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | string (UUID) | |
| `campaignId` | string (UUID) | |
| `campaignTitle` | string | Cópia local do título |
| `amount` | number | |
| `paymentMethod` | `Pix` \| `Card` | |
| `status` | `Pending` \| `Received` \| `Declined` \| `Rejected` \| `Refunded` | |
| `statusReason` | `PixExpired` \| `CardDeclined` \| `CampaignNotAcceptingDonations` \| null | O front transforma em frase (ex.: "O cartão foi recusado pelo banco") |
| `createdAt` | string (ISO) | |

| Erro | Quando |
|---|---|
| `401` | Sem token |

**Usado por:** Minhas doações (`/minhas-doacoes`). Com doação `Pending` na lista, a tela consulta de novo a cada 10 s.

### `GET /api/donations/{id}`

Doação do doador logado (o id do doador vem do JWT). Doação de outra conta responde `404`. A tela de pagamento consulta **a cada 2 s** enquanto o status é `Pending` (no Pix, sempre; no cartão, depois que o cartão foi enviado) e para quando o status muda.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | string (UUID) | |
| `campaignId` | string (UUID) | |
| `campaignTitle` | string | Cópia local do título, mantida pelo contexto Donations (mesma ideia da cópia do doador) |
| `amount` | number | |
| `paymentMethod` | `Pix` \| `Card` | |
| `status` | `Pending` \| `Received` \| `Declined` \| `Rejected` \| `Refunded` | `Received` = pagamento aprovado, já soma no total |
| `statusReason` | `PixExpired` \| `CardDeclined` \| `CampaignNotAcceptingDonations` \| null | Só em `Declined`/`Rejected`. O frontend traduz para o texto |
| `createdAt` | string (ISO) | |
| `pix` | objeto \| null | Só no Pix. `null` enquanto o Worker ainda não pediu a cobrança ao gateway (a tela mostra "Gerando o código Pix") |
| `pix.copyPasteCode` | string | Código "copia e cola" (BR Code). O QR Code é desenhado no navegador a partir dele |
| `pix.expiresAt` | string (ISO) | Criação + 30 min. Passou disso sem pagamento: `Declined` com `PixExpired` |
| `card` | objeto \| null | Só no Cartão, depois do `POST .../card-payment`: `{ "brand": "Visa", "last4": "1111" }` |

```json
{
  "id": "8b3e957f-0e01-4f70-a858-6c9488bb99bf",
  "campaignId": "6f1c2a4e-0b7d-4c1e-9a52-1d2f3a4b5c02",
  "campaignTitle": "Reforma da brinquedoteca",
  "amount": 50,
  "paymentMethod": "Pix",
  "status": "Pending",
  "statusReason": null,
  "createdAt": "2026-12-16T15:00:00Z",
  "pix": { "copyPasteCode": "00020126510014br.gov.bcb.pix…6304A1F3", "expiresAt": "2026-12-16T15:30:00Z" },
  "card": null
}
```

| Erro | Quando |
|---|---|
| `401` | Sem token |
| `404` | Doação não existe ou é de outra conta |

**Usado por:** tela de Pagamento (`/doacoes/{id}/pagamento`).

### `POST /api/donations/{id}/card-payment`

Envia o cartão para cobrança. O cartão é **tokenizado no navegador pelo SDK do gateway**: número e CVV nunca chegam à nossa API, que recebe só o token (decisão do CONTEXTO: nunca guardar número de cartão nem CVV). A API repassa o pedido ao Worker, que cobra no gateway.

```json
{ "cardToken": "tok_…" }
```

Resposta **`202 Accepted`** sem corpo. O resultado chega pelo `GET /api/donations/{id}` (`Received`, ou `Declined` com `CardDeclined`).

| Erro | Quando |
|---|---|
| `400` | Token ausente ou inválido |
| `401` | Sem token de acesso |
| `404` | Doação não existe ou é de outra conta |
| `409` | A doação não é de cartão, não está `Pending` ou o cartão já foi enviado |

**Usado por:** formulário do cartão na tela de Pagamento.
