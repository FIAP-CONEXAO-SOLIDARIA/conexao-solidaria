# Conexão Solidária: contexto do projeto

> **Para que serve este arquivo:** é a memória do projeto. Todo chat novo (Claude Code ou outro) deve ler este arquivo antes de começar. Ao terminar uma etapa, registre no [Diário de bordo](#7-diário-de-bordo) o que foi feito, o que foi decidido e onde ficaram os artefatos.
>
> **Enunciado original:** [docs/enunciado/HACKATHON-11NETT.pdf](docs/enunciado/HACKATHON-11NETT.pdf)

---

## 1. Resumo

- **Contexto:** Hackathon da Pós Tech FIAP, turma **11NETT** (.NET).
- **Cliente fictício:** ONG **Esperança Solidária**, que acolhe crianças em situação de vulnerabilidade há mais de 10 anos.
- **Problema:** a gestão de doadores e de campanhas de arrecadação é manual, e isso limita a expansão da ONG.
- **Solução:** plataforma digital **"Conexão Solidária"**, com foco em **escalabilidade, observabilidade e automação**.
- **Nossa missão:** arquitetar e desenvolver o **MVP**.
- **Critério-chave:** a avaliação pesa a **arquitetura aplicada**, não só o funcionamento.

## 2. Requisitos funcionais (resumo do enunciado)

### RF1: Autenticação e autorização (RBAC)
- Autenticação com **JWT**.
- Duas roles: **`GestorONG`** e **`Doador`**.
- Endpoints de gestão liberados só para `GestorONG`.

### RF2: Gestão de campanhas (acesso: `GestorONG`)
- Criar e editar campanha com os campos obrigatórios: `Titulo` (string), `Descricao` (string), `DataInicio` (datetime), `DataFim` (datetime), `MetaFinanceira` (decimal), `Status` (`Ativa` | `Concluida` | `Cancelada`).
- **Regras:** `DataFim` não pode estar no passado; `MetaFinanceira > 0`.

### RF3: Cadastro de doador (acesso: público)
- Campos: `NomeCompleto`, `Email` (**único** no banco), `CPF` (**validar formato**), `Senha` (**hash**, ex.: BCrypt).

### RF4: Painel de transparência (acesso: público)
- API pública que lista **apenas campanhas com status `Ativa`**.
- Retorna: `Titulo`, `MetaFinanceira`, **`ValorTotalArrecadado`** (calculado a partir das doações **processadas**).

### RF5: Processo de doação (acesso: doador logado)
- O doador envia uma **intenção de doação** com `IdCampanha` e `ValorDoacao`.
- **Regra:** não é permitido doar para campanha encerrada ou cancelada.

## 3. Requisitos técnicos obrigatórios

| Tema | Exigência |
|---|---|
| **Microsserviços** | No mínimo **2 serviços** distintos (ex.: API de Campanhas/Usuários + Worker de Processamento de Doações) |
| **Mensageria assíncrona** | Ao receber uma doação, a API **NÃO** atualiza o total direto no banco. Ela **publica um evento** (ex.: `DoacaoRecebidaEvent`) no **RabbitMQ ou Kafka**. O **Worker** consome e atualiza o `ValorTotalArrecadado` |
| **Kubernetes** | Rodar em cluster local (Minikube, Kind, Docker Desktop K8s…). Entregar os `.yaml` (**Deployments, Services, ConfigMaps**) |
| **Observabilidade** | Expor `/health` ou `/metrics`. **Grafana** com pelo menos 1 dashboard com métricas reais (CPU/memória dos pods ou contagem de requisições HTTP). O enunciado cita **Zabbix e Grafana** |
| **CI/CD** | Pipeline (GitHub Actions, Azure DevOps…) disparado a **cada push na branch principal**: **`dotnet build`** + **geração da imagem Docker** (obrigatório). Deploy automático no K8s é opcional |

### Bônus (sem impacto na nota)
- Testes de unidade (xUnit/NUnit) no domínio, **rodando dentro do CI**.
- API Gateway (Ocelot, KrakenD) roteando para os microsserviços.

## 4. Entregáveis

1. **Repositório público** com `README.md` explicando, passo a passo, como subir a infraestrutura e a aplicação localmente.
2. **Desenho da arquitetura:** diagrama com microsserviços, bancos, broker e ferramentas de observabilidade.
3. **PDF justificando a escolha dos bancos de dados** ("por que o banco X e o banco Y").
4. **Vídeo de até 15 min**, focado em comprovar a arquitetura e o funcionamento, não em ler código. Roteiro obrigatório:
   - [ ] a. Explicação do diagrama de arquitetura
   - [ ] b. Pipeline de CI rodando e gerando a imagem Docker com sucesso
   - [ ] c. `kubectl get pods` com os pods rodando + dashboard do Grafana com dados em tempo real
   - [ ] d.i. Autenticação via Postman/Swagger e obtenção do JWT
   - [ ] d.ii. Criação de uma campanha
   - [ ] d.iii. Doação: payload enviado → mensagem passando na UI do RabbitMQ/Kafka → API pública mostrando o valor atualizado pelo Worker
5. **Relatório de entrega (PDF ou TXT)**, postado na data da entrega, com: nome do grupo, participantes e usernames do Discord, link da documentação, link do(s) repositório(s) e link do vídeo.

## 5. Plano de trabalho (fases)

| Fase | Foco | Status |
|---|---|---|
| **1. Negócio** | Event Storming, BPMN, regras, glossário, bounded contexts | 🟡 Em andamento |
| 2. Arquitetura | Diagrama, divisão em serviços, escolha de bancos e broker, ADRs | ⚪ Pendente |
| 3. Fundação | Solução .NET, estrutura de projetos, Docker, CI | ⚪ Pendente |
| 4. Funcionalidades | RF1 a RF5 | ⚪ Pendente |
| 5. Infra | Kubernetes (.yaml), broker, bancos | ⚪ Pendente |
| 6. Observabilidade | `/health`, `/metrics`, Grafana (+ Zabbix) | ⚪ Pendente |
| 7. Entrega | README, PDF dos bancos, vídeo, relatório | ⚪ Pendente |

### Fase 1: negócio (ferramentas e processos)

**Ferramentas:**
- **Event Storming:** Qlerify (modelagem assistida por IA) e/ou Miro/FigJam (sessão colaborativa); Excalidraw para versionar.
- **BPMN:** Camunda Modeler / bpmn.io (arquivos `.bpmn` no repo).
- **Arquitetura:** draw.io.

**Processos a mapear de ponta a ponta:**
1. **Doação** (principal, aparece no vídeo): Registrar Intenção → `DoacaoRecebida` → broker → Worker → `DoacaoProcessada` → `ValorArrecadadoAtualizado` → Painel atualizado.
2. **Ciclo de vida da campanha:** `CampanhaCriada` → `CampanhaEditada` → `CampanhaConcluida` / `CampanhaCancelada`.
3. **Cadastro e acesso:** `DoadorCadastrado` → `UsuarioAutenticado` (JWT com a role).
4. **Painel de transparência:** modelo de leitura (projeção) atualizado a cada `ValorArrecadadoAtualizado`.

**Bounded contexts esperados:** Identidade e Acesso · Campanhas · Doações · Transparência.

**O que deve sair da Fase 1:** export do Event Storming, BPMN da Doação e da Campanha, regras e premissas decididas, glossário e mapa de contextos. Tudo em `docs/negocio/`.

## 6. Decisões e questões em aberto

### Questões em aberto (hotspots): decidir na Fase 1
- [ ] A campanha pode ser encerrada **entre** a API aceitar a doação e o Worker processar. O Worker valida o status de novo?
- [ ] **Idempotência:** como evitar que o Worker some a mesma doação duas vezes?
- [ ] Falha no processamento: retry? Dead-letter queue (DLQ)?
- [ ] Existe valor mínimo de doação? (zero e negativo, com certeza, não)
- [ ] Quem conclui a campanha: manual, automático ao passar a `DataFim` ou ao atingir a meta?
- [ ] A campanha nasce `Ativa`? Se a `DataInicio` estiver no futuro, ela já aceita doação?
- [ ] Pode editar a meta para menos do que já foi arrecadado? Pode editar campanha que já recebeu doações?
- [ ] Como é criado o primeiro **`GestorONG`**? (o cadastro público só cria `Doador`; provável seed/migration)
- [ ] Pagamento real fica **fora do escopo** (é só "intenção de doação"). Confirmar e documentar.

### Decisões tomadas
| Data | Decisão | Motivo |
|---|---|---|
| 2026-12-01 | Stack .NET (exigida pelo curso: `dotnet build` no CI) | Requisito do enunciado |

## 7. Diário de bordo

> Formato: data, etapa, o que foi feito, decisões, artefatos gerados (com caminho), próximos passos.

### 2026-12-01: Dia 1, início da fase de negócio
- **Feito:** leitura do enunciado; definição das ferramentas da Fase 1 (Qlerify para modelar, Event Storming, BPMN); levantamento dos processos e dos hotspots (seções 5 e 6).
- **Artefatos:** `CONTEXTO.md` (este arquivo); enunciado em `docs/enunciado/HACKATHON-11NETT.pdf`.
- **Próximos passos:**
  - [ ] Modelar o domínio no **Qlerify** (brainstorm/Event Storming)
  - [ ] Big Picture → Process Level da Doação
  - [ ] Resolver os hotspots da seção 6
  - [ ] BPMN da Doação e do Ciclo de Campanha
  - [ ] Glossário (linguagem ubíqua) + mapa de bounded contexts

## 8. Glossário (linguagem ubíqua)

> Preencher durante o Event Storming. Usar exatamente estes termos no código.

| Termo | Significado |
|---|---|
| Campanha | Ação de arrecadação com meta financeira e período definido |
| Meta Financeira | Valor-alvo da campanha (> 0) |
| Intenção de Doação | Pedido de doação enviado pelo doador; ainda não soma no total |
| Doação Processada | Doação consumida pelo Worker e somada ao total arrecadado |
| Valor Total Arrecadado | Soma das doações processadas de uma campanha |
| GestorONG | Usuário da ONG que gerencia campanhas |
| Doador | Usuário público que se cadastra e faz doações |
