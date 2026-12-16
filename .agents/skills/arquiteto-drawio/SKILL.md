---
name: arquiteto-drawio
description: Use ao desenhar, alterar ou revisar a arquitetura do Conexão Solidária no draw.io (módulos, APIs, workers, filas, eventos, contratos de mensagem, bancos), ou quando pedirem um novo módulo, fluxo ou diagrama de serviços em docs/arquitetura.
---

# Arquiteto draw.io

Desenha a arquitetura (em inglês) como fluxo de serviços: quem chama, qual API recebe, qual mensagem sai (e com quais dados), qual worker consome e o que é salvo. Para CLI e XML, use também a skill `drawio:drawio`.

## Como trabalhar
1. Leia `CONTEXTO.md` (seções 6 e 9) e `docs/negocio/`. O desenho não pode contrariar uma decisão registrada; se precisar, aponte o conflito e pergunte.
2. Trabalhe **um módulo por vez**, conversando antes de desenhar. Para cada módulo, responda com o usuário o roteiro abaixo e espere o ok.
3. Edite `docs/arquitetura/conexao-solidaria.drawio`: a página **Board** reúne tudo; páginas por módulo são opcionais. O usuário também edita à mão, então releia o arquivo antes e altere só as células necessárias; nunca regenere o arquivo inteiro.
4. Exporte o PNG, olhe a imagem e corrija texto cortado, seta cruzando ícone ou rótulo sobreposto.
5. Registre o que foi decidido na seção **Módulos decididos** desta skill e, se for decisão de arquitetura, no `CONTEXTO.md` (seção 6).
6. Não faça commit nem push sem o ok do usuário.

### Roteiro por módulo
1. **Entradas:** quem chama (Doador, GestorONG, Visitante, sistema externo, agendador) e por qual rota.
2. **Síncrono:** o que a API resolve na hora e responde (validações, erros 4xx).
3. **Assíncrono:** que mensagem sai, para quem, e **com quais dados** (contrato).
4. **Consumo:** quem consome, o que faz e o que publica depois.
5. **Persistência:** o que cada serviço grava e onde (cada serviço só escreve no próprio banco).
6. **Falhas:** o que acontece se der erro (retry, DLQ, compensação). Detalhe vai para um fluxo de referência.

## Ícones (biblioteca `azure2`, embutida no draw.io)
O ícone representa o **papel**, não um produto Azure: a fila é RabbitMQ, mesmo com ícone do Service Bus.

| Papel | Imagem em `img/lib/azure2/` | L x A | Origem |
|---|---|---|---|
| Entrada HTTP | `app_services/App_Service_Domains.svg` | 65x52 | usuário |
| API e worker | `general/Code.svg` | 64x52 | usuário |
| Fila / mensagem a processar | `integration/Service_Bus.svg` | 68x60 | usuário |
| Evento publicado (já aconteceu) | `integration/System_Topic.svg` | 68x60 | usuário |
| Banco | `databases/SQL_Database.svg` | 48x64 | usuário |
| Keycloak | `identity/External_Identities.svg` | 62x68 | proposta |
| E-mail (Mailpit) | `other/Azure_Communication_Services.svg` | 68x50 | proposta |
| Gateway de pagamento | `integration/API_Management_Services.svg` | 65x60 | proposta |
| Imagens (MinIO) | `storage/Storage_Accounts.svg` | 65x52 | proposta |

"Proposta" ainda não foi aprovada. Para um papel novo, busque com `find-shapes.js "azure2 <termo>"` (skill drawio) e troque `https://app.diagrams.net/img/` por `img/`.

## Idioma e nomes
**Todo o diagrama é em inglês:** serviços, rotas, filas, eventos, campos de contrato, rótulos de seta, títulos de raia e de fluxo de referência. A conversa com o usuário e a documentação continuam em português.
- Use os nomes em inglês já decididos em `CONTEXTO.md` (seção 9).
- **Termo de domínio que ainda não está na seção 9:** pare e avise o usuário antes de usar, propondo o nome em inglês, porque ele pode quebrar a linguagem ubíqua. Só desenhe depois do ok; se aprovado, registre na seção 9 do `CONTEXTO.md` (e no glossário, se for termo novo).
- Serviço: kebab-case, `<module>-api`, `<module>-worker`, `<module>-db`.
- Fila e evento: snake_case. Fila (algo a processar) termina em `_event` (`donation_intent_event`); evento publicado é o fato no passado (`donation_received`).
- Campo de contrato: camelCase (`campaignId`, `amount`, `paymentMethod`).
- Entrada: verbo e rota REST no plural (`POST /donations`, `POST /donors`).
- Rótulo de seta: curto, verbo no presente dizendo a ação (`Saves pending donation`).

## Contratos de mensagem
Toda fila e todo evento do board tem contrato. O contrato fica **só no ícone** da mensagem (propriedades + tooltip em JSON); não há cartão nem balão no desenho. Abaixo de quem usa fica a persistência.

### No ícone (dados embutidos)
O ícone da mensagem vira um `<object>` com uma propriedade por campo (no draw.io: *Edit Data*, `Ctrl+M`). Passando o mouse, o tooltip mostra o payload em JSON (formato abaixo).
```xml
<object id="donation_requested" label="donation_requested"
        tooltip="&lt;b&gt;donation_requested&lt;/b&gt; v1 · campaigns.events&lt;pre style=&quot;margin:4px 0 0;font-family:Consolas,Menlo,monospace;font-size:11px;&quot;&gt;{&#10;  &amp;quot;donationId&amp;quot;: &amp;quot;uuid&amp;quot;,&#10;  &amp;quot;amount&amp;quot;: &amp;quot;decimal&amp;quot;&#10;}&lt;/pre&gt;"
        version="1" exchange="campaigns.events" donationId="uuid" amount="decimal">
  <mxCell style="image;aspect=fixed;html=1;align=center;fontSize=12;image=img/lib/azure2/integration/Service_Bus.svg;labelPerimeter=1;" vertex="1" parent="...">
    <mxGeometry x="..." y="..." width="68" height="60" as="geometry"/>
  </mxCell>
</object>
```

### Tooltip em JSON
Passando o mouse no ícone, o tooltip mostra o contrato como **JSON indentado**, legível:
```
donation_requested v1 · campaigns.events
{
  "donationId": "uuid",
  "campaignId": "uuid",
  "donorId": "uuid",
  "amount": "decimal",
  "paymentMethod": "Pix | Card"
}
```
- O tooltip é HTML (o draw.io sanitiza e renderiza): cabeçalho `<b>nome</b> vN · exchange` e o payload num `<pre>` com `JSON.stringify(fields, null, 2)`. O `<pre>` mantém a indentação; as quebras de linha viram `&#10;` no atributo.
- Valor de cada campo é o tipo (`uuid`, `string`, `decimal`, `datetime`, `int`); enum com `|` (`"Pix | Card"`); opcional com `?` no nome (`"reason?"`). Até 7 campos; passou disso, a mensagem provavelmente faz coisa demais.
- Não desenhe cartão nem balão de contrato no board: o contrato fica só no ícone (propriedades + tooltip).

### Envelope comum
Mostrado **uma vez**, na legenda do board; não se repete nos tooltips.

| Campo | Tipo | Para quê |
|---|---|---|
| `messageId` | uuid | o consumidor ignora repetidas (idempotência) |
| `occurredAt` | datetime UTC | quando o fato aconteceu |
| `correlationId` | uuid | segue a doação de ponta a ponta nos logs |
| `version` | int | evolução do contrato |

### Regras do contrato
- Nunca dados de cartão (número, CVV) nem senha. Dado pessoal só quando o consumidor precisa dele (ex.: `cpf` em `donor_profile_updated`, para o pagamento) e mascarado nos logs.
- Valor em `decimal` com `currency` implícita BRL.
- Mudou campo obrigatório: nova versão (`v2`), as duas convivem até o consumidor migrar.

### Exemplos (ilustrativos, até o módulo ser decidido)
| Mensagem | Exchange | Produz → consome | `data` |
|---|---|---|---|
| `donation_intent_event` | `donations.events` | donations-api → donations-worker | `donationId`, `campaignId`, `donorId`, `amount`, `paymentMethod` |
| `payment_result_event` | `donations.events` | donations-api (webhook) → donations-worker | `donationId`, `transactionId`, `result` (Approved/Declined/Expired), `reason?` |
| `donation_received` | `donations.events` | donations-worker → campaigns-worker | `donationId`, `campaignId`, `amount`, `receivedAt` |
| `campaign_status_changed` | `campaigns.events` | campaigns-api → donations-worker | `campaignId`, `status`, `startDate`, `endDate` |

## Board
- **Em cima, o fluxo principal:** uma raia por processo, lado a lado, com o nome no topo (azul). Ordem: Cadastro e login, Gestão de campanhas, Doação, Painel de transparência, Encerramento. Ligue as raias com setas laterais.
- **Embaixo, os fluxos de referência** (raias amarelas): todo detalhe que polui o fluxo principal, como uma integração externa ou o tratamento de falha, vira um bloco com código, e o fluxo completo fica aqui.
- **Bloco de referência:** retângulo amarelo tracejado, 150x60, com o código em negrito e a ação (`GTW01` / Solicita pagamento). O título da raia de detalhe repete o código, que também é o `id` dela; o bloco leva um link `data:action/json` com `scroll` para esse id.
- **Código:** três letras e dois números. Em uso: `GTW01` pagamento, `EST01` estorno, `IDN01` convite de gestor. Reservado: `MSG01` retry e DLQ (vale para todas as filas; não desenhe DLQ no fluxo principal).
- **Legenda** (canto do board): ícones por papel e o envelope comum das mensagens.
- Um serviço pode se repetir em várias raias; mesmo nome é o mesmo serviço.

## Layout
- Fluxo principal na horizontal, da esquerda para a direita: entrada → API → fila → worker → evento.
- **Abaixo** de quem usa: banco e dependências síncronas.
- Cerca de 170 px entre centros (220 se a seta tiver rótulo); 170 px entre linhas.
- Rotule a seta quando a ação não for óbvia. Entre serviço e fila, sem rótulo.

## Estilos
Ícone:
```
image;aspect=fixed;html=1;align=center;fontSize=12;image=img/lib/azure2/<imagem>;labelPerimeter=1;
```
Seta (em seta que sai para baixo, não fixe `exitX/exitY`, senão ela cruza o nome do ícone):
```
edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=light-dark(#8A94A6, #676f7f);strokeWidth=1.25;startSize=8;endArrow=blockThin;endFill=1;endSize=7;
```
Rótulo (célula filha da seta, `connectable="0"`):
```
edgeLabel;html=1;align=center;verticalAlign=middle;resizable=0;points=[];fontSize=11;fontColor=#333333;labelBackgroundColor=#f5f5f5;labelBorderColor=#666666;labelPadding=0 4;
```

## Exportar
`-p` é o número da página, começando em 1. Erros de cache no terminal são inofensivos.
```bash
"/c/Program Files/draw.io/draw.io.exe" -x -f png -b 10 -s 2 -p 1 -o docs/arquitetura/board.png docs/arquitetura/conexao-solidaria.drawio
```

## Módulos decididos
Preencha à medida que cada módulo for fechado com o usuário (serviços, mensagens e contratos aprovados).

| Módulo | Serviços | Mensagens | Status |
|---|---|---|---|
| Identity | Keycloak (cadastro, login e Google nas páginas com o nosso tema; e-mail único, senha com hash, role Doador padrão), `identity-api` (`PUT /donors/me`: CPF pedido uma vez só, na 1ª doação; valida dígitos e unicidade e grava o perfil `User` no `identity-db`; `POST /managers`: convite `IDN01`), `identity-db` | `donor_profile_updated` → donations (`donorId`, `fullName`, `cpf`) | decidido |
| Campaigns | | | pendente |
| Donations | | | pendente |
| Plataforma (API Gateway, RabbitMQ, Prometheus, Grafana) | | | pendente |
