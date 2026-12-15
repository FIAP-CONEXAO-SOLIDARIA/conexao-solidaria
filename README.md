# Conexão Solidária

Plataforma de doações da ONG fictícia **Esperança Solidária**, que acolhe crianças em situação de vulnerabilidade. É o MVP do Hackathon da Pós Tech FIAP, turma **11NETT** (.NET).

A ONG cria campanhas de arrecadação, o doador contribui por Pix ou cartão, e qualquer pessoa acompanha quanto cada campanha já arrecadou no **Painel de Transparência**.

<p>
  <a href="docs/frontend/README.md"><img src="docs/frontend/img/desktop/painel.png" width="600" alt="Painel de Transparência, desktop"></a>
  <a href="docs/frontend/README.md"><img src="docs/frontend/img/mobile/primeira-doacao.png" width="190" alt="Detalhe da campanha e doação, mobile"></a>
</p>

> **Situação:** negócio concluído, protótipos prontos e arquitetura em andamento. O código ainda não começou.

## Documentação

| Tema | O que tem | Link |
|---|---|---|
| **Contexto** | Requisitos, decisões, glossário e diário de bordo | [CONTEXTO.md](CONTEXTO.md) |
| **Negócio** | Event Storming, BPMN, bounded contexts e mapa de contextos | [docs/negocio](docs/negocio/README.md) |
| **Frontend** | Telas desktop e mobile, diretiva visual e HTMLs | [docs/frontend](docs/frontend/README.md) |
| **Protótipo** | Telas e design system no Figma | [Abrir no Figma](https://www.figma.com/design/4mZRkvugLAofpB7bcIbJul) |
| **Arquitetura** | ADR 0001: Keycloak como provedor de identidade | [docs/arquitetura/adr](docs/arquitetura/adr/0001-keycloak-identidade.md) |
| **Enunciado** | PDF do hackathon | [HACKATHON-11NETT.pdf](docs/enunciado/HACKATHON-11NETT.pdf) |

## Protótipos do frontend

São 9 telas web responsivas, em desktop e mobile, com estilo simples e cor só onde tem função.

- **Público:** Painel de Transparência, Cadastro e Login
- **Doador:** Detalhe da campanha + doar, Pagamento via Pix e Minhas doações
- **Gestor da ONG:** Gestão de campanhas, Nova campanha e Editar campanha

<p>
  <img src="docs/frontend/img/desktop/gestao.png" width="390" alt="Gestão de campanhas, desktop">
  <img src="docs/frontend/img/desktop/minhas-doacoes.png" width="390" alt="Minhas doações, desktop">
</p>

[Ver todas as telas](docs/frontend/README.md) · [Figma](https://www.figma.com/design/4mZRkvugLAofpB7bcIbJul) · [Google Stitch](https://stitch.withgoogle.com/projects/17447280756310447945) (privado)

## Como a doação funciona

1. O doador escolhe a campanha, o valor e a forma de pagamento. Na primeira doação, informa o CPF.
2. A API registra a **intenção de doação** e publica um evento no broker, sem mexer no total da campanha.
3. O **Worker** confere se a campanha ainda aceita doações e solicita o pagamento ao gateway (simulado no MVP).
4. Com o pagamento aprovado, o valor entra no total e aparece no Painel de Transparência.

O processo completo está no [BPMN](docs/negocio/bpmn/README.md) e no [Event Storming](docs/negocio/event-storming.md).

## Andamento

| Fase | Situação |
|---|---|
| 1. Negócio | ✅ Pronta |
| 2. Arquitetura | 🟡 Em andamento (Identidade decidida) |
| Protótipos do frontend | ✅ Telas prontas; falta ligar a navegação |
| 3. Fundação (.NET, Docker, CI) | ⚪ Pendente |
| 4. Funcionalidades | ⚪ Pendente |
| 5. Infraestrutura (Kubernetes, broker, bancos) | ⚪ Pendente |
| 6. Observabilidade (Grafana, Zabbix) | ⚪ Pendente |
| 7. Entrega | ⚪ Pendente |

O passo a passo para rodar a aplicação entra aqui quando o código começar.
