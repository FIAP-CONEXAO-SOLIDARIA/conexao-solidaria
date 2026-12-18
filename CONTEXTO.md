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
| **1. Negócio** | Event Storming, BPMN, regras, glossário, bounded contexts | ✅ Pronta (ADR 0001 do Keycloak em 2026-12-15) |
| 2. Arquitetura | Diagrama, divisão em serviços, escolha de bancos e broker, ADRs | 🟡 Em andamento (Identidade decidida) |
| Protótipos do frontend | Telas desktop e mobile, design system no Figma | ✅ Telas prontas (falta a navegação clicável) |
| Design system em código | Workspace Angular, tokens, componentes base e Storybook | 🟡 Núcleo pronto (demais componentes entram com as telas) |
| Telas do frontend | App `web` a partir dos protótipos, com mocks de API (MSW) | 🟡 Em andamento (telas do doador, Gestão e Nova campanha prontas; falta Editar campanha) |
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
1. **Doação** (principal, aparece no vídeo): `IntencaoDoacaoRegistrada` → broker → Worker → `PagamentoSolicitado` → `DoacaoRecebida` (pagamento aprovado) → `ValorArrecadadoAtualizado` → Painel atualizado.
2. **Ciclo de vida da campanha:** `CampanhaCriada` → `CampanhaEditada` → `CampanhaConcluida` / `CampanhaCancelada`.
3. **Cadastro e acesso:** `DoadorCadastrado` → `UsuarioAutenticado` (JWT com a role).
4. **Painel de transparência:** modelo de leitura (projeção) atualizado a cada `ValorArrecadadoAtualizado`.

**Bounded contexts (decidido em 2026-12-02):** Identidade e Acesso (Generic) · Campanhas (Core, inclui o painel de transparência como read model) · Doações (Core).

**O que deve sair da Fase 1:** export do Event Storming, BPMN da Doação e da Campanha, regras e premissas decididas, glossário e mapa de contextos. Tudo em `docs/negocio/`.

## 6. Decisões e questões em aberto

### Questões em aberto (hotspots): decidir na Fase 1
- [x] A campanha pode ser encerrada **entre** a API aceitar a doação e o Worker processar. O Worker valida o status de novo? → **Sim** (ver decisões)
- [x] **Idempotência:** como evitar que o Worker some a mesma doação duas vezes? → `IdDoacao` + registro de ids processados
- [x] Falha no processamento: retry? Dead-letter queue (DLQ)? → retry + DLQ
- [x] Existe valor mínimo de doação? (zero e negativo, com certeza, não) → mínimo de **R$ 1,00**
- [x] Quem conclui a campanha: manual, automático ao passar a `DataFim` ou ao atingir a meta? → manual pelo GestorONG a qualquer momento, com motivo, **ou automático ao atingir a `DataFim`** (motivo "Data fim atingida")
- [x] A campanha nasce `Ativa`? Se a `DataInicio` estiver no futuro, ela já aceita doação? → nasce `Ativa` por padrão, mas pode ser criada `Inativa`; aceita doação só a partir da `DataInicio`
- [x] Pode editar a meta para menos do que já foi arrecadado? Pode editar campanha que já recebeu doações? → regras R1 a R4 (ver decisões)
- [x] Como é criado o primeiro **`GestorONG`**? (o cadastro público só cria `Doador`; provável seed/migration) → import do realm no Keycloak (ver decisões)
- [x] Pagamento real fica **fora do escopo** (é só "intenção de doação"). Confirmar e documentar. → **revisto: pagamento entra no escopo** (gateway simulado, Pix e Cartão)
- [x] Quem chama o gateway de pagamento: a API ou o Worker? Como o webhook do Pix vira evento no broker? → Worker chama; webhook entra pela API e publica `PagamentoConfirmado`
- [x] Campanha cancelada com doações já pagas: estorno automático, a pedido ou o valor fica com a ONG? → **estorno automático**

### Decisões tomadas
| Data | Decisão | Motivo |
|---|---|---|
| 2026-12-01 | Stack .NET (exigida pelo curso: `dotnet build` no CI) | Requisito do enunciado |
| 2026-12-02 | Worker revalida o status da campanha antes de somar; se não estiver `Ativa`, gera `DoacaoRejeitada` | A campanha pode mudar entre a API aceitar e o Worker processar |
| 2026-12-02 | Idempotência no Worker por `IdDoacao` (ids processados são registrados e repetidos ignorados) | Broker entrega "at least once"; evita somar duas vezes |
| 2026-12-02 | Falha no Worker: retry e depois dead-letter queue (DLQ) | Não perder doações e permitir reprocessar |
| 2026-12-02 | `ValorDoacao` mínimo de **R$ 1,00**; só aceita doação para campanha `Ativa`, não pausada, dentro do período (Pausada, Inativa, Concluída e Cancelada recusam) | Decisão do grupo |
| 2026-12-02 | Campanha nasce `Ativa` por padrão; aceita doação só entre `DataInicio` e `DataFim`; conclusão/cancelamento manual pelo GestorONG no MVP | Simplicidade do MVP |
| 2026-12-02 | Novo status **`Inativa`** (além de `Ativa`/`Concluida`/`Cancelada` do enunciado): o gestor pode criar a campanha inativa; ela não aparece no painel nem aceita doação até o evento `CampanhaAtivada` | Requisito do grupo: preparar a campanha antes de publicar. Extensão do enunciado, justificar no vídeo/ADR |
| 2026-12-02 | Hotspot resolvido não é apagado: o cartão fica marcado como concluído com a decisão; as regras viram Given-When-Then no evento e a decisão entra nesta tabela | Rastreabilidade das decisões |
| 2026-12-02 | *(Revisto em 2026-12-15: cadastro e login passam para as páginas do Keycloak, sem `POST /doadores`; ver ADR 0001.)* Identidade e acesso no **Keycloak** (pod no cluster). A API de Identidade expõe `POST /doadores`, valida CPF (dígito verificador) e e-mail e cria o usuário pela Admin API; o Keycloak guarda a senha com hash (Argon2 por padrão; extensão BCrypt opcional) e emite o JWT com as roles `GestorONG`/`Doador`. Login social (Google etc.) via identity brokering | Arquitetura mais robusta e login externo; Auth0 descartado por ser SaaS e não rodar no cluster local |
| 2026-12-02 | Primeiro GestorONG vem no JSON de import do realm (ConfigMap, senha via Secret), com senha temporária (`UPDATE_PASSWORD` no primeiro login) | Cadastro público só cria `Doador`; dispensa código de seed |
| 2026-12-02 | Novos GestorONG são convidados por e-mail (`execute-actions-email`); local com Mailpit como SMTP | Gestor define a própria senha; fluxo demonstrável no vídeo |
| 2026-12-02 | ~~Pagamento real fora do escopo~~ → **Pagamento no escopo** com **gateway simulado** (Pix e Cartão). A intenção leva `MetodoPagamento`; fluxo: Intenção de Doação Registrada → ◆ campanha ativa? → Pagamento Solicitado → ◆ Pagamento aprovado? → Sim: Doação Recebida / Não ou Pix expirado: Pagamento Recusado. Só pagamento aprovado soma no total. Nunca guardar número de cartão/CVV (só token e id da transação) | Decisão do grupo: deixar o fluxo mais realista. Extensão do enunciado (RF5 fala só em intenção) |
| 2026-12-02 | Edição de campanha (Example Mapping): **R1** sem doações processadas (Ativa ou Inativa) = edição livre; **R2** com doações, `Titulo`/`Descricao` editáveis com histórico (quem, quando, antes, depois) e motivo obrigatório; **R3** com doações, `MetaFinanceira` só aumenta (nunca abaixo do arrecadado), `DataFim` só prorroga, `DataInicio` fixa após o início; **R4** status não muda por edição | Doação é sensível: corrigir texto sem quebrar o "contrato" com o doador. Campanha toda errada e com doações → cancelar e criar outra |
| 2026-12-02 | **Inativação** (`CampanhaInativada`) só para campanha `Ativa` **sem doações processadas**: some do painel e não aceita doação. Com doações, a campanha não pode ser inativada: só pausar, concluir ou cancelar | Inativa = "não publicada"; não faz sentido esconder campanha que já recebeu dinheiro |
| 2026-12-02 | **Pausa** (`CampanhaPausada` / `CampanhaRetomada`), diferente de inativar: campanha `Ativa` (com ou sem doações) deixa de aceitar doação, mas **continua no painel** com indicação "pausada" e o total mantido; fila → `DoacaoRejeitada`; R2/R3 continuam valendo; pode ser concluída/cancelada pausada; retomar exige `DataFim` no futuro (a pausa não prorroga sozinha) | Interromper a arrecadação sem perder a transparência |
| 2026-12-02 | O **Worker** chama o gateway de pagamento depois de consumir o evento da intenção (`IntencaoDoacaoRegistrada`); o webhook do Pix entra pela **API**, que publica `PagamentoConfirmado` no broker | API continua leve e só publica eventos; processamento e integração ficam no Worker |
| 2026-12-02 | Campanha cancelada → **estorno automático** de todas as doações pagas (evento `DoacaoEstornada`, uma única vez por doação) | Justo com o doador; simples com gateway simulado |
| 2026-12-02 | "Doação Recebida" = pagamento aprovado. A API publica no broker o evento da **intenção** (`IntencaoDoacaoRegistradaEvent`), não um `DoacaoRecebidaEvent` | Linguagem ubíqua: só é "recebida" quando o dinheiro entra. O `DoacaoRecebidaEvent` do enunciado é só exemplo ("ex."); explicar no vídeo/ADR |
| 2026-12-02 | Painel de Transparência: **por padrão lista `Ativa` e `Pausada`** (pausada com indicação; desvio do RF4 a justificar no ADR) e tem **filtro opcional para encerradas** (Concluídas e Canceladas, com total final; nas canceladas, indicação de estorno). `Inativa` nunca aparece | Transparência: o histórico das campanhas precisa ser público |
| 2026-12-02 | Campanha ganha **imagem de capa opcional** (JPG, PNG ou WebP, até 5 MB); sem imagem, o painel mostra uma imagem padrão. Trocar a imagem com doações segue a R2 (motivo + histórico). Onde armazenar (blob/MinIO) vai para ADR | Campanha mais atrativa no painel |
| 2026-12-02 | **Conclusão automática por prazo:** ao atingir a `DataFim`, campanha `Ativa` (inclusive pausada) é concluída pelo sistema com motivo "Data fim atingida" (evento `PrazoDaCampanhaEncerrado` → `CampanhaConcluida`) | Evita campanha "ativa" vencida no painel; gestor não precisa lembrar de encerrar |
| 2026-12-02 | **`Pausada` é um status novo** (não flag). Status finais do domínio: `Inativa`, `Ativa`, `Pausada`, `Concluida`, `Cancelada` | Decisão do grupo; extensão do enunciado (justificar no ADR) |
| 2026-12-02 | Meta atingida (100%) **não** encerra a campanha: continua aceitando doações e o total pode passar da meta | ONG não recusa doação; encerramento é do gestor ou da `DataFim` |
| 2026-12-02 | Pix expira em **30 minutos** → `PagamentoRecusado` (Pix expirado) | Prazo usual de mercado |
| 2026-12-02 | Read model **"Minhas Doações"**: o doador vê só as próprias doações (campanha, valor, método, data, status Pendente/Recebida/Recusada/Rejeitada/Estornada); o id do doador vem do JWT | Transparência para o doador; demonstrável no vídeo |
| 2026-12-02 | **3 bounded contexts:** Identidade e Acesso (Generic; agregado `Usuario`, credenciais no Keycloak), Campanhas (Core; agregado `Campanha` com `ValorTotalArrecadado` atualizado só por eventos) e Doações (Core; agregado `Doacao` com pagamento e estorno). **Transparência não é contexto próprio:** é o read model "Listar Campanhas do Painel" dentro de Campanhas | Agregado = fronteira de consistência: a Campanha não precisa das doações na mesma transação (o total é assíncrono por exigência do enunciado). Transparência não tem regras nem agregado |
| 2026-12-02 | Mapeamento inicial para serviços: Keycloak (+ endpoint de cadastro) · API de Campanhas (+ painel) · Doações = API que recebe a intenção + **Worker** que processa | Atende ao mínimo de 2 serviços; detalhar na Fase 2 |
| 2026-12-02 | **Idioma híbrido:** tudo que vira código (bounded contexts, entidades, campos, comandos, read models) em **inglês**; eventos, raias, fases, hotspots e Given-When-Then em **português**. Roles mantêm os nomes do enunciado (`GestorONG`, `Doador`). Mapeamento na seção 9 | Código em inglês sem retrabalho; quadro de negócio legível para a banca e o vídeo |
| 2026-12-02 | O quadro do Qlerify guarda só **regras de negócio**. Detalhes técnicos (retry, DLQ, como garantir idempotência) ficam nesta seção e nos ADRs; no quadro, idempotência aparece como regra de negócio ("cada doação soma uma única vez") | Pedido do grupo: separar negócio de implementação |
| 2026-12-02 | **R5** "Nota de Atualização Publicada" (comunicado aos doadores) fica **fora do MVP** (evento cinza no quadro) | Escopo |
| 2026-12-02 | Eventos de pagamento e estorno (Pagamento Solicitado, ◆ Pagamento aprovado?, Pagamento Recusado, Estorno Solicitado) ficam na **raia do Gateway**; o read model nesses passos é a consulta que o Worker faz antes de chamar o gateway | Decisão do grupo: quem executa a regra do pagamento é o gateway; o Worker só faz a intermediação |
| 2026-12-02 | GestorONG pode **concluir** a campanha a qualquer momento (meta atingida, doação recebida por fora etc.), mesmo antes da `DataFim` e com qualquer percentual; **cancelar** vale para Ativa ou Inativa; ambos exigem motivo e são estados finais. Doações ainda na fila são rejeitadas pelo Worker | Flexibilidade da ONG; consistência com a revalidação no Worker |
| 2026-12-08 | **BPMN é visão de negócio**: raias por papel (Doador, Gestor ONG, Plataforma) e Gateway como pool externo; sem API/Worker nem detalhes assíncronos. A checagem "Campanha aceita doação?" aparece uma vez; a segunda conferência no Worker e a "Doação Rejeitada" ficam para a Fase 2 (diagrama de sequência/ADR) | BPMN é escrito por uma pessoa de negócio; arquitetura muda sem mudar o processo |
| 2026-12-08 | Doação e Ciclo de Vida da Campanha num **único `.bpmn`** (três pools), colorido por tipo de elemento e por raia | Pedido do grupo: um arquivo só para apresentar |
| 2026-12-08 | Bounded contexts documentados com **Bounded Context Canvas** (DDD Crew) e **mapa de contextos no Context Mapper** (U/D, OHS, PL, CF, ACL, Partnership) | O diagrama Mermaid anterior não mostrava os padrões de relação |
| 2026-12-08 | Spec oficial do Qlerify versionada em `docs/negocio/qlerify/qlerify-domain-model.json` (originalmente na raiz), via *Push spec to GitHub* | Guardar a fonte bruta do Event Storming (decisões, hotspots, critérios), não só o resumo em Markdown |
| 2026-12-14 | Protótipos no **Google Stitch** com diretiva visual **estilo minimalista**: fonte Inter, fundo cinza-claro e branco, um único acento azul-petróleo `#0A6E8A` só onde tem função (botão principal, barra de progresso, links, foco); nada de gradientes, vidro, overlays ou selos coloridos; vermelho só para Cancelada | Versões anteriores (v1 genérica; v3/v3.1 com cor sobreposta) foram rejeitadas por chamar atenção demais |
| 2026-12-15 | **Cadastro, login e Google nas páginas do Keycloak** (com o tema da plataforma, OIDC Authorization Code + PKCE). Não há `POST /login` nem `POST /donors` nas nossas APIs; quem se cadastra recebe a role `Doador` por padrão. Login com Google **entra no MVP** | Senha nunca passa pelo nosso código; um caminho só para e-mail/senha e Google. Detalhes em [ADR 0001](docs/arquitetura/adr/0001-keycloak-identidade.md) |
| 2026-12-15 | **Keycloak guarda só credencial, e-mail e roles**; o perfil do doador (`fullName`, `cpf`) fica no `identity-db` da `identity-api`, ligado pelo `sub` do JWT | Padrão de mercado; mantém o agregado `User` do contexto Identity |
| 2026-12-15 | **CPF pedido uma única vez, na primeira doação**, se o perfil ainda não tiver (evento "CPF do Doador Informado", `PUT /donors/me`). Sem tela de perfil; o CPF **não pode ser alterado** pela plataforma (só pelo suporte, fora do MVP). **CPF único** por doador | Quem entra pelo Google não informa CPF. Desvio do RF3 (CPF no cadastro), justificar no vídeo/ADR |
| 2026-12-15 | Doações mantém **cópia local do doador** via `donor_profile_updated` (`donorId`, `fullName`, `cpf`) publicado pela `identity-api`; a API recusa a intenção de quem não tem CPF e o Worker confere de novo antes de cobrar. CPF mascarado nos logs | Regra no backend, sem chamada síncrona entre serviços; o gateway pode precisar do documento do pagador |
| 2026-12-14 | Erros HTTP em todas as APIs com **Problem Details** (RFC 9457) e mensagem amigável: 400 entrada inválida, 401 sem token, 403 sem permissão, 409 conflito (ex.: CPF já usado) | Front mostra a mensagem; o status diz o tipo do erro |
| 2026-12-11 | **Diagrama de arquitetura todo em inglês** (serviços, rotas, filas, contratos, rótulos); termo de domínio fora da seção 9 é combinado antes. Convenções na skill `arquiteto-drawio` | Código em inglês; o diagrama é a ponte para o código |
| 2026-12-15 | Frontend em **Angular 22**, com o setup oficial de IA: MCP do Angular CLI no `.mcp.json` da raiz (fixado na versão 22) e skills oficiais `angular-developer` e `angular-new-app` | O Claude passa a usar a documentação e as boas práticas da versão atual do Angular |
| 2026-12-15 | Frontend num **Angular workspace em `frontend/`**: lib `ui` (design system, importada como `@cs/ui`), app `web` e, depois, o tema do Keycloak com **Keycloakify** usando a mesma lib | Um só lugar para tokens e componentes, usado pelo app e pelas páginas de login/cadastro |
| 2026-12-15 | Design system sobre o **Spartan** (comportamento acessível no `@spartan-ng/brain`, visual *helm* copiado para o repo) com **Tailwind CSS 4**; tokens como **variáveis CSS** do tema do Spartan em `projects/ui/src/styles/theme.css`, sem Sass/Less. Descartados: Angular Aria e Angular Primitives (só comportamento, mais trabalho), PrimeNG sem estilo, Material e NG-ZORRO (visual próprio forte) | Menos esforço para ter o conjunto completo com visual minimalista; o Tailwind 4 não roda com pré-processadores e o tema do Spartan lê variáveis CSS em tempo de execução |
| 2026-12-15 | Primeira leva do design system só com o **núcleo** (botão, campo com máscara de CPF e moeda, controle segmentado, barra, status, card de campanha, menu e rodapé); tabela, modal com motivo, upload, toast, estado vazio e bloco do Pix entram com as telas | O núcleo aparece em quase todas as telas; o resto nasce melhor junto da tela que o usa |
| 2026-12-15 | Componentes documentados e testados no **Storybook 11** (angular-vite) com o addon de acessibilidade (axe falha como erro); testes de unidade com Vitest | Catálogo para o time e para o vídeo; WCAG AA é obrigatório |
| 2026-12-15 | **"AI native" só no desenvolvimento** por enquanto (Claude + MCP do Angular + skills); nada de LLM, WebMCP ou servidor MCP no produto do MVP | Escopo do MVP; recursos de IA no produto ficam para depois |
| 2026-12-16 | **Mocks da API com MSW** (Mock Service Worker): o app usa `HttpClient`/`httpResource` de verdade e o MSW responde no navegador só no `ng serve` (`useMockApi`); no build de produção ele não entra. Cenários `?cenario=vazio`, `erro` e `lento` | Trocar para o backend sem mexer nas telas; mesmos mocks no Storybook e nos testes |
| 2026-12-16 | **Contratos da API nascem com as telas**: models em `core/models` (inglês, seção 9) + handlers do MSW + [`docs/arquitetura/contratos-api.md`](docs/arquitetura/contratos-api.md), que é a referência para o backend | Pedido do grupo: o front documenta o que o back precisa entregar |
| 2026-12-16 | Estrutura do app `web`: `core/` (config, models, mocks) e `features/<tela>/` com a página, `components/` e `services/` | Padrão do Angular, uma pasta por tela |
| 2026-12-16 | Painel de Transparência: **só o controle segmentado** "Em andamento / Encerradas" (sem interruptor nem lista fixa); destaque = campanha que aceita doação e começou por último; busca de novo a cada 30 s; `acceptsDonations` vem calculado do backend | O protótipo tinha três controles para a mesma coisa |
| 2026-12-16 | **Login simulado** atrás da abstração `AuthSession` (`core/auth`) até o Keycloak entrar: "Entrar" loga como doadora de teste e volta à página; um interceptor põe o `Bearer` nas chamadas para `/api` e os mocks devolvem 401 sem ele | Fazer as telas de doador agora sem esperar o Keycloak; trocar depois só a implementação |
| 2026-12-16 | Detalhe + doar: o **visitante vê a campanha e o painel pede login** ("Entrar para doar"); o doador escolhe valor (sugestões 20/50/100/200, mínimo R$ 1,00) e Pix ou Cartão no controle segmentado; **dados do cartão só na tela de pagamento**. Envio: `PUT /donors/me` (só na 1ª doação) → `POST /donations` (`202 Accepted`) → `/doacoes/{id}/pagamento` | Intenção leve, sem dado sensível; o pagamento é a próxima etapa |
| 2026-12-16 | **Pagamento com cartão tokenizado no navegador**: o formulário manda os dados ao SDK do gateway (`CardTokenizer`) e a API recebe só o token em `POST /donations/{id}/card-payment`; o QR Code do Pix é desenhado no front a partir do copia e cola (`pix.copyPasteCode`). A tela consulta `GET /donations/{id}` a cada 2 s enquanto `Pending` e os motivos de recusa vêm como código (`statusReason`) | Número e CVV nunca passam pelo nosso backend; o backend não precisa gerar imagem; texto da tela fica no front |
| 2026-12-16 | **Animações fluidas só com recursos nativos**: tokens de movimento (`--ease-smooth`, molas em `linear()`, durações) e classes `cs-enter`/`cs-leave`/`cs-reveal`/`cs-pressable` no `theme.css`; `animate.enter`/`animate.leave` do Angular para entrar e sair do DOM; View Transitions no router. Sem `@angular/animations` (descontinuado) e sem bibliotecas como Motion. Bounce só em toque físico; "reduzir movimento" vira fade curto | Sensação fluida (toque imediato, molas, transições) sem dependência nova; o Motion só faria diferença em gestos com inércia, que o MVP quase não tem |
| 2026-12-18 | **Gestão de campanhas** em `/gestao/campanhas`, só para `GestorONG` (guard no front, 401/403 na API). Ações de status por rota própria, `POST /management/campaigns/{id}/{activate\|deactivate\|pause\|resume\|complete\|cancel}`, com o motivo no corpo de concluir e cancelar; regra violada volta `409` com a mensagem para a tela. "Inativar" só aparece em campanha ativa sem doações. Concluir e cancelar abrem um **modal com motivo** (`<dialog>` nativo, `ReasonDialog` na lib `ui`); pausar, retomar, ativar e inativar são diretos. Login simulado entra como gestora quando o destino é `/gestao/...`; doador logado vê "acesso negado" | Um comando por ação deixa a regra de cada transição no backend e combina com os comandos do Event Storming; ações reversíveis não pedem confirmação |
| 2026-12-18 | **Nova campanha**: `POST /management/campaigns` com datas como dia inteiro em Brasília (início 00:00, fim 23:59:59, enviados em UTC) e `status` `Active` (padrão, como decidido em 2026-12-02) ou `Inactive`; a capa sobe antes, em `POST /management/cover-images` (multipart), e só quando a pessoa salva. Componente `ImageUpload` na lib `ui` confere tipo e tamanho no navegador | O gestor pensa em dias, não em horários; o upload separado mantém o JSON da campanha simples e não deixa imagem órfã de quem desistiu |
| 2026-12-16 | **Contrato de mensagem só no tooltip do ícone, em JSON indentado**; sai o cartão roxo (balão) acima da mensagem no board. Regra na skill `arquiteto-drawio` e no `board.js` do kit | O balão poluía o desenho; o tooltip em JSON é legível e fica junto da mensagem |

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

### 2026-12-02: Big Picture Event Storming no Qlerify
- **Feito:** Big Picture modelado no Qlerify (projeto "Conexao Solidaria", workflow `solidario`). Raias: Doador, Plataforma (API), Gestor ONG, Worker de Doações, Visitante (anônimo). Fases: 1. Acesso, 2. Campanha, 3. Doação, 4. Transparência, 5. Encerramento.
- **Linha do tempo:** Gestor ONG Provisionado → Doador Cadastrado → Usuário Autenticado → Campanha Criada → Campanha Editada → Intenção de Doação Registrada → Doação Recebida (publicada no broker) → ◆ Campanha ainda está ativa? → Sim: Doação Processada → Valor Arrecadado Atualizado → Painel de Transparência Atualizado / Não: Doação Rejeitada → ◆ Como a campanha termina? → Campanha Concluída / Campanha Cancelada.
- **Hotspots:** registrados como cartões "Problem" nos eventos; respostas na seção 6.
- **Artefatos:** workflow `solidario` no Qlerify (id `78d764ff-f6d8-4ca2-9b4e-54f5308b4807`).
- **Próximos passos:**
  - [x] Modelar o domínio no Qlerify (Big Picture)
  - [ ] Process Level da Doação (comando, agregado, evento, policy, read model)
  - [x] Example Mapping do hotspot de edição de campanha
  - [ ] BPMN da Doação e do Ciclo de Campanha
  - [x] Bounded contexts e agregados no Qlerify
  - [x] Comandos por evento
  - [x] Read models por passo (o que o ator vê antes de agir)
  - [x] Export para `docs/negocio/` (`docs/negocio/event-storming.md`)
  - [ ] Mapa de contextos (diagrama)
  - [ ] ADR: Keycloak como provedor de identidade
- **Atualização (mesmo dia):** modelo do Qlerify exportado para [`docs/negocio/event-storming.md`](docs/negocio/event-storming.md): raias, fases, bounded contexts, fluxo em Mermaid, eventos com comando/read model, entidades, regras Given-When-Then e extensões ao enunciado. Mergeado na `main`.
- **Atualização (mesmo dia):** quadro visual do Event Storming (raias × fases, com comando, read model, agregado, decisões e hotspots, igual ao Qlerify) em `docs/negocio/img/event-storming-board.png` (o `.svg` saiu do repositório em 2026-12-08), gerado por `tools/event-storming-board.py`; link do Qlerify no topo de `docs/negocio/event-storming.md`.
- **Atualização (mesmo dia):** estorno passa pelo gateway: Campanha Cancelada → **Estorno Solicitado** (raia do Gateway, `RequestRefund`) → **Doação Estornada** (Worker, `ConfirmRefund`, quando o gateway confirma). Sem "Estorno Recusado": no gateway simulado o estorno de pagamento aprovado sempre funciona; falha é retry técnico.
- **Atualização (mesmo dia):** eventos de consulta/projeção ligados a um contexto ("Painel de Transparência Atualizado" e "Consultado" → Campaigns; "Minhas Doações Consultadas" → Donations). Raias reorganizadas: atores humanos em cima (Visitante, Doador, Gestor ONG) e, embaixo, "[Sistema] Plataforma (API)", "[Sistema] Worker de Doações" e "[Externo] Gateway de Pagamento (simulado)" (o Qlerify não diferencia tipos de raia).
- **Atualização (mesmo dia):** read models por passo: `GetCampaignDetails` (editar, mudar status, doar), `ListManagerCampaigns` (lista de gestão, inclusive inativas), `ListExpiredActiveCampaigns` (agendador da conclusão por prazo), `GetCampaignDonationStatus` (Worker confere a campanha antes de cobrar), `ListPaidDonationsByCampaign` (estorno), além de `ListTransparencyPanelCampaigns` (também antes de doar) e `MyDonations`. Login, cadastro e criação de campanha não têm read model (formulário vazio). Process Level concluído no Qlerify.
- **Atualização (mesmo dia):** modelo convertido para o padrão híbrido (contextos `Identity`, `Campaigns`, `Donations`; entidades `User`, `Campaign`, `Donation`) e **21 comandos** criados, um por evento (ex.: `RegisterDonationIntent` → "Intenção de Doação Registrada"). Validação: 6 avisos *minor* intencionais (campos só de entrada: `password` fica no Keycloak; `changeReason` vai para o histórico; `note` é fora do MVP). Próximo: read models por passo.
- **Atualização (mesmo dia):** bounded contexts e agregados criados no Qlerify (`Usuario`, `Campanha`, `Doacao`), com 21 eventos ligados ao seu agregado; read models ligados às entidades; validação do modelo sem pendências. Próximo: comandos.
- **Atualização (mesmo dia):** revisão geral: critérios em "Doador Cadastrado" (RF3) e "Doação Rejeitada"; decididos meta 100% aberta, Pix 30 min e `Pausada` como status; evento "Minhas Doações Consultadas" com read model "Minhas Doações". Big Picture fechado; próximo: bounded contexts e agregados, depois comandos e read models.
- **Atualização (mesmo dia):** terceiro caminho de término: "Prazo da Campanha Encerrado" (sistema) → "Campanha Concluída" com motivo "Data fim atingida".
- **Atualização (mesmo dia):** imagem de capa opcional na campanha (critérios em "Campanha Criada" e "Campanha Editada"; campo `imagemUrl` no painel).
- **Atualização (mesmo dia):** painel com filtro de encerradas; read model renomeado para "Listar Campanhas do Painel".
- **Atualização (mesmo dia):** linguagem ubíqua: "Doação Recebida" passa a significar doação com **pagamento aprovado** (antigo "Doação Processada"). O evento intermediário foi removido: o que a API publica no broker é a **Intenção de Doação Registrada**. Fluxo: Intenção de Doação Registrada → ◆ Campanha ainda está ativa? → Pagamento Solicitado → ◆ Pagamento aprovado? → Doação Recebida → Valor Arrecadado Atualizado.
- **Atualização (mesmo dia):** estorno automático no cancelamento (evento "Doação Estornada"); cartões técnicos de DLQ e idempotência removidos do quadro (idempotência virou Given-When-Then de negócio em "Doação Processada"); hotspot "Campanha ainda está ativa?" resolvido. Todos os hotspots fechados.
- **Atualização (mesmo dia):** pagamento entra no escopo: raia "Gateway de Pagamento (simulado)", eventos "Pagamento Solicitado" e "Pagamento Recusado", decisão "Pagamento aprovado?"; intenção com mínimo de R$ 1,00 e `MetodoPagamento`. Dois hotspots novos em aberto (quem chama o gateway; estorno no cancelamento).
- **Atualização (mesmo dia):** pausa separada da inativação: eventos "Campanha Pausada" e "Campanha Retomada"; "Campanha Inativada" restrita a campanhas sem doações.
- **Atualização (mesmo dia):** evento "Campanha Inativada" com 6 critérios; R1 ajustada para depender só de haver doações processadas.
- **Atualização (mesmo dia):** hotspots de edição e de encerramento resolvidos; Given-When-Then em "Campanha Editada" (R1 a R4), "Campanha Concluída" e "Campanha Cancelada"; evento cinza "Nota de Atualização Publicada (fora do MVP)". Hotspots resolvidos levam o prefixo "✅ HOTSPOT RESOLVIDO" (o Qlerify não exibe o "concluído" em cartões Problem).
- **Atualização (mesmo dia):** campanha pode nascer `Inativa`; novo evento "Campanha Ativada"; critérios Given-When-Then em "Campanha Criada" e regras de acesso (200/401/403) em "Usuário Autenticado".
- **Atualização (mesmo dia):** ator **Visitante (anônimo)** adicionado: consulta o painel público sem login (evento "Painel de Transparência Consultado" + read model "Listar Campanhas Ativas"). Não é uma role no Keycloak, é acesso anônimo (`[AllowAnonymous]`).
- **Atualização (mesmo dia):** decidido Keycloak para identidade. No Qlerify, o evento virou "Gestor ONG Provisionado (realm import)", o hotspot foi marcado como resolvido e entrou o evento "Gestor ONG Convidado".

### 2026-12-08: BPMN, mapa de contextos e canvases
- **Feito:** BPMN único em [`docs/negocio/bpmn/conexao-solidaria.bpmn`](docs/negocio/bpmn/conexao-solidaria.bpmn) (pools Doação, Gateway de Pagamento e Ciclo de Vida da Campanha), gerado e validado com a skill **Miragon bpmn-cli** (`.agents/skills/bpmn`), legenda em `docs/negocio/bpmn/README.md`. Mapa de contextos refeito com o **Context Mapper** ([`docs/negocio/bounded-context-map.md`](docs/negocio/bounded-context-map.md), fonte em `docs/negocio/context-map/conexao-solidaria.cml`). **Bounded Context Canvas** dos 3 contextos ([`docs/negocio/bounded-context.md`](docs/negocio/bounded-context.md), gerados por `tools/bounded-context-canvas.py`). Índice da Fase 1 em [`docs/negocio/README.md`](docs/negocio/README.md) com a referência ao Qlerify. Spec do Qlerify em `docs/negocio/qlerify/qlerify-domain-model.json`. PR #2 fechado (conteúdo incorporado).
- **Skills no repo:** `find-skills` e `bpmn` (`.agents/skills/`, `skills-lock.json`). A Miragon bpmn-cli exige Node 24.
- **Próximos passos:**
  - [ ] ADR 0001: Keycloak como provedor de identidade (`docs/arquitetura/adr/`)
  - [ ] Fase 2: diagrama de arquitetura, sequência da doação assíncrona (segunda conferência, webhook do Pix, retry/DLQ), bancos e broker

### 2026-12-09: Organização de `docs/negocio`
- **Feito:** imagens só em PNG (saíram `context-map.svg`, `event-storming-board.svg` e os `canvas-*.html`; os scripts em `tools/` geram o PNG direto). MDs renomeados: `bounded-context-canvas.md` → [`bounded-context.md`](docs/negocio/bounded-context.md) e `mapa-de-contextos.md` → [`bounded-context-map.md`](docs/negocio/bounded-context-map.md). Spec do Qlerify movida da raiz para `docs/negocio/qlerify/`. README da Fase 1 com a seção "Estrutura da pasta".
- **Atenção:** no próximo *Push spec to GitHub* do Qlerify, informar o caminho `docs/negocio/qlerify/qlerify-domain-model.json` (ou mover o arquivo se ele cair na raiz).
- **Próximos passos:**
  - [ ] ADR 0001: Keycloak como provedor de identidade (`docs/arquitetura/adr/`)

### 2026-12-14: Protótipos do frontend (Google Stitch)
- **Feito:** MCP do Google Stitch conectado; skills de design instaladas (`frontend-design`, `ui-ux-pro-max`, `stitch-generate-design`, `stitch-manage-design-system`, `accessibility`, `apple-design`). Painel de Transparência iterado no Stitch até a **v3.2**, aprovada: estilo minimalista, campanha em destaque + faixa horizontal de cards, "cor só com função, sem sobreposições". Com a diretiva aprovada, telas de cadastro, login (referência do tema do Keycloak), detalhe + doar, Pix, Minhas Doações, gestão de campanhas, nova campanha e edição com doações (R2/R3 + motivo).
- **Artefatos:** [`docs/frontend/prototipos/stitch/`](docs/frontend/prototipos/stitch/README.md) (HTML + PNG de cada tela, CSS base em `assets/estilo.css`); projeto Stitch "Conexão Solidária - Protótipo" (id `17447280756310447945`).
- **Próximos passos:**
  - [x] Versões mobile das telas
  - [x] Levar os protótipos para o Figma
- **Atualização (mesmo dia):** 9 telas desktop levadas para o Figma a partir do HTML das telas do **Google Stitch** (versão mais recente de cada uma, salva em `docs/frontend/prototipos/stitch/stitch-export/`): [Conexão Solidária - Protótipo](https://www.figma.com/design/4mZRkvugLAofpB7bcIbJul), com as páginas Público, Doador, Gestor e Design system (variáveis, estilos de texto e componentes). Menu, rodapé, botão principal (`#0a6e8a`) e Cancelada em vermelho foram unificados, porque variavam entre as telas do Stitch.
- **Atualização (mesmo dia):** versão mobile das 9 telas (390 px) gerada no Stitch e montada no mesmo arquivo do Figma, ao lado das desktop. É **web responsivo, não aplicativo**: menu hambúrguer no cabeçalho, sem barra de abas inferior, tabelas viram cards ou listas e os cards de campanha ficam empilhados. HTMLs em `docs/frontend/prototipos/stitch/stitch-export/mobile/`. O botão "Continuar com Google" também entrou no Cadastro.
- **Atualização (2026-12-15):** Cadastro e Login viraram as páginas do **Keycloak com o tema do projeto** (cadastro sem CPF), no Stitch, no Figma e nos HTMLs. O CPF entrou na **primeira doação**: estados "Primeira doação" e "CPF inválido" no Detalhe + doar (`campanha-detalhe-doar-primeira-doacao.html`). A versão anterior do cadastro, com CPF, está em `docs/frontend/prototipos/stitch/arquivo-2026-12-15-cadastro-com-cpf/`, caso a banca exija. **Próximo passo:** perguntar à banca sobre o uso do Keycloak no RF3.
- **Atualização (2026-12-15):** documentação publicada: [`README.md`](README.md) com a visão do projeto e [`docs/frontend/README.md`](docs/frontend/README.md) com as telas, a diretiva visual e os links do Figma e do Stitch.

### 2026-12-15: Identidade (Fase 2) e ADR 0001
- **Feito:** discussão da arquitetura módulo a módulo começou por Identidade (decisões na seção 6). [ADR 0001: Keycloak como provedor de identidade](docs/arquitetura/adr/0001-keycloak-identidade.md). Event Storming, BPMN, mapa de contextos e canvases atualizados: cadastro e login no Keycloak, novo evento "CPF do Doador Informado" e relação Identity → Donations por evento. Skill `arquiteto-drawio` com contratos de mensagem e regra de inglês.
- **Próximos passos:**
  - [ ] Desenhar a raia de Identidade no draw.io (`docs/arquitetura/conexao-solidaria.drawio`)
  - [ ] Discutir Campanhas, depois Doações e pagamento, depois a plataforma (gateway, broker, observabilidade, bancos)

### 2026-12-15: Setup do Angular com IA
- **Feito:** Node 24.22.3 e Angular CLI 22.3.1 no PC; MCP do Angular (`angular-cli`) e skills oficiais no repositório. Testado com um projeto descartável (build, testes e chamadas ao MCP). O projeto Angular ainda não foi criado.
- **Artefatos:** [`docs/frontend/setup-angular-ia.md`](docs/frontend/setup-angular-ia.md), `.mcp.json`, `.agents/skills/angular-*`.
- **Próximos passos:**
  - [x] Definir a organização do projeto no repositório e criá-lo com `ng new --ai-config=claude-code`

### 2026-12-15: Design system em código (Angular + Spartan)
- **Feito:** brainstorm da organização do frontend (decisões na seção 6). Workspace Angular 22 criado em [`frontend/`](frontend/README.md) com `--ai-config=claude-code`: lib `ui` e app `web`. Spartan (estilo `maia`) + Tailwind 4, tokens da v3.2 em `frontend/projects/ui/src/styles/theme.css`, fonte Inter local. Núcleo: botão, campo, máscaras e validação de CPF e moeda, controle segmentado, barra, status, card de campanha, menu com hambúrguer e rodapé. Storybook 11 com axe sem violações nas histórias; 14 testes passando; página inicial provisória do app usando os componentes.
- **Artefatos:** [`frontend/README.md`](frontend/README.md) (como rodar, tokens, componentes), regras do design system para IA em `frontend/CLAUDE.md`.
- **Próximos passos:**
  - [ ] Telas do app a partir dos protótipos, começando pelo Painel de Transparência
  - [ ] Tema do Keycloak com Keycloakify usando a lib `ui`
  - [ ] Skill própria do design system quando houver regras além das do README

### 2026-12-16: Animações fluidas no design system
- **Feito:** movimento nativo (decisão na seção 6): botão afunda no toque e volta com mola, card sobe no hover, controle segmentado com pílula que desliza, barra que enche ao aparecer, painel do menu com a curva suave, erro de campo que entra e sai, entrada escalonada dos cards e View Transitions entre páginas. História *Fundamentos/Movimento* no Storybook; regras no `frontend/README.md` e no `frontend/CLAUDE.md`.
- **Atualização (mesmo dia):** o estilo é só inspiração: sem nome de marca no código e nos docs (token `--ease-apple` virou `--ease-smooth`).

### 2026-12-16: Primeira tela, Painel de Transparência
- **Feito:** mocks de rede com MSW, models dos contratos e o Painel de Transparência no app `web` (números do topo, campanha em destaque, faixa de cards com setas no desktop, filtro Em andamento/Encerradas, estados de carregando, vazio e erro). Componente novo `EmptyState` e função `formatDate` na lib `ui`. Menu e rodapé viraram landmarks (`banner`/`contentinfo`) para o axe. Ordem combinada das telas: Painel → Detalhe + doar (CPF na primeira doação) → Pagamento (polling em `GET /donations/{id}`) → Minhas doações → Gestão, Nova e Editar campanha → tema do Keycloak.
- **Artefatos:** [`docs/arquitetura/contratos-api.md`](docs/arquitetura/contratos-api.md), `frontend/projects/web/src/app/features/transparency-panel/`, `core/mocks/`, `core/models/`.
- **Próximos passos:**
  - [x] Detalhe da campanha + doar
- **Atualização (mesmo dia):** Detalhe da campanha + doar (`features/campaign-detail/`): capa, números, datas, "Sobre a campanha" e o painel de doação com os estados visitante, campanha sem aceitar doação, primeira doação (CPF) e formulário (Signal Forms). Login simulado (`AuthSession`), contratos `GET /campaigns/{id}`, `GET`/`PUT /donors/me` e `POST /donations` em [`contratos-api.md`](docs/arquitetura/contratos-api.md). Próximo: tela de pagamento (Pix e Cartão) com polling em `GET /donations/{id}`.
- **Atualização (mesmo dia):** tela de Pagamento (`features/donation-payment/`): Pix com QR Code desenhado no navegador (lib `uqr`), contagem de 30 min e copia e cola; cartão com máscaras novas na lib `ui` (`csCardNumberMask`, `csCardExpiryMask`, validação de Luhn) e tokenização pelo gateway (`CardTokenizer`, simulado); polling de 2 s em `GET /donations/{id}` e telas de resultado (recebida, cartão recusado, Pix expirado, rejeitada, estornada). Contratos `GET /donations/{id}` e `POST /donations/{id}/card-payment` em [`contratos-api.md`](docs/arquitetura/contratos-api.md). No mock, a doação paga entra no total da campanha. Próximo: Minhas doações.

### 2026-12-16: Contratos sem balão no draw.io
- **Feito:** a skill `arquiteto-drawio` e o kit (`docs/arquitetura/kit-arquiteto-drawio.md`, com o `board.js`) não desenham mais o cartão de contrato acima da mensagem; o tooltip do ícone mostra o contrato em JSON indentado (`<pre>`). Página Board do `docs/arquitetura/conexao-solidaria.drawio` regenerada sem os balões (as linhas subiram, porque não há mais espaço reservado para eles) e `docs/arquitetura/board.png` exportado de novo.

### 2026-12-17: Minhas doações
- **Feito:** tela `features/my-donations/` (`/minhas-doacoes`): total doado, doações recebidas e campanhas apoiadas (só `Received` conta), histórico com filtro Todas/Pendentes/Recebidas no controle segmentado, tabela no desktop e cartões no celular, frase explicando cada status e link "Continuar pagamento" nas pendentes (a lista atualiza a cada 10 s enquanto houver pendente). Estados de visitante, vazio e erro. Componente novo `DonationStatusBadge` na lib `ui`. Contrato `GET /donations` em [`contratos-api.md`](docs/arquitetura/contratos-api.md); o mock começa com o histórico do protótipo.
- **Próximos passos:**
  - [ ] Telas do gestor: Gestão de campanhas, Nova campanha e Editar campanha (R2/R3 com motivo)
  - [ ] Tema do Keycloak

### 2026-12-18: Gestão de campanhas
- **Feito:** tela `features/campaign-management/` (`/gestao/campanhas`): resumo (quantidade e total arrecadado, sem as canceladas), filtro Todas/Ativas/Pausadas/Inativas/Encerradas no controle segmentado, busca sem diferenciar acentos, tabela no desktop e cartões no celular, ações por status (Editar, Ativar, Inativar, Pausar, Retomar, Concluir, Cancelar, Ver histórico) e mensagem depois de cada ação. Modal com motivo (`ReasonDialog`) e selo "Gestão" no menu (`Navbar` com `badge`) na lib `ui`. Rotas `/acesso-negado` e guard `managerGuard`. Mocks: gestora de teste, campanhas com status mutável no `sessionStorage` (o painel público reflete), campanha inativa de exemplo e estorno das doações no cancelamento. Contratos em [`contratos-api.md`](docs/arquitetura/contratos-api.md).
- **Próximos passos:**
  - [x] Nova campanha (`/gestao/campanhas/nova`)
  - [ ] Editar campanha (R2/R3 com motivo)
  - [ ] Tema do Keycloak
- **Atualização (mesmo dia):** tela `features/campaign-create/` (`/gestao/campanhas/nova`): seções Sobre, Meta e período, Imagem de capa e Publicação (Ativa por padrão), validações do RF2 (meta > 0, fim não pode estar no passado nem antes do início), foco no primeiro campo com erro e volta para a lista com a mensagem "Campanha criada". Componente `ImageUpload` na lib `ui`. Contratos `POST /management/campaigns` e `POST /management/cover-images` em [`contratos-api.md`](docs/arquitetura/contratos-api.md). No mock, a campanha criada aparece na gestão e, se ativa, no painel.

## 8. Glossário (linguagem ubíqua)

> Preencher durante o Event Storming. Usar exatamente estes termos no código.

| Termo | Significado |
|---|---|
| Campanha | Ação de arrecadação com meta financeira e período definido |
| Meta Financeira | Valor-alvo da campanha (> 0) |
| Intenção de Doação | Pedido de doação enviado pelo doador; ainda não soma no total |
| Doação Recebida | Doação com pagamento **aprovado**, somada ao total arrecadado. Equivale à "doação processada" do RF4 |
| Valor Total Arrecadado | Soma das doações processadas de uma campanha |
| GestorONG | Usuário da ONG que gerencia campanhas |
| Doador | Usuário público que se cadastra (e-mail e senha ou Google) e faz doações; informa o CPF uma única vez, na primeira doação |
| CPF do Doador Informado | Momento em que o doador informa o CPF (só na primeira doação); a partir daí ele pode doar e o CPF não muda |
| Visitante | Pessoa não autenticada que consulta o Painel de Transparência; não é uma role |
| Campanha Inativa | Campanha criada mas ainda não publicada: fora do painel e sem aceitar doações |
| Campanha Pausada | Campanha ativa que temporariamente não aceita doações, mas continua visível no painel |
| Método de Pagamento | Forma escolhida pelo doador na intenção: `Pix` ou `Cartao` |
| Gateway de Pagamento | Serviço externo (simulado no MVP) que cobra Pix/Cartão e informa aprovado ou recusado |
| Doação Estornada | Doação paga devolvida ao doador porque a campanha foi cancelada |
| Imagem de Capa | Foto opcional da campanha exibida no painel |
| Doação Rejeitada | Doação descartada pelo Worker porque a campanha não está mais ativa |
| Agregado | Fronteira de consistência: conjunto de dados que muda junto numa transação (`Usuario`, `Campanha`, `Doacao`) |
| Hotspot | Dúvida ou risco marcado no Event Storming para decidir depois |
| Realm | Espaço de configuração no Keycloak com usuários, roles e clients do sistema |
| Convite de Gestor | E-mail enviado pelo Keycloak para um novo GestorONG definir a senha |
| Bounded Context Canvas | Cartão (modelo DDD Crew) que descreve um bounded context por dentro: propósito, mensagens, linguagem e decisões |
| Mapa de contextos | Diagrama das relações entre bounded contexts (upstream/downstream e padrões como OHS, ACL, Partnership) |
| Design system | Conjunto de tokens e componentes reutilizáveis da interface (lib `ui` em `frontend/`) |
| MSW (Mock Service Worker) | Biblioteca que responde as chamadas da API no navegador com dados simulados, enquanto o backend não existe |
| Tokenização do cartão | O SDK do gateway troca os dados do cartão por um token no navegador; a plataforma só recebe e guarda o token |
| Área de gestão | Parte do app só para `GestorONG` (`/gestao/...`), com a lista de campanhas e as ações de status |
| Token (de design) | Valor nomeado do visual (cor, fonte, raio) guardado como variável CSS e usado por todos os componentes |

## 9. Mapeamento PT → EN (código)

> O quadro de negócio fica em português; o código usa os nomes em inglês abaixo.

| Português (negócio) | Inglês (código) |
|---|---|
| Identidade e Acesso / Campanhas / Doações | `Identity` / `Campaigns` / `Donations` |
| Usuário / Campanha / Doação | `User` / `Campaign` / `Donation` |
| NomeCompleto, Email, CPF | `fullName`, `email`, `cpf` |
| Titulo, Descricao, DataInicio, DataFim | `title`, `description`, `startDate`, `endDate` |
| MetaFinanceira, ValorTotalArrecadado | `financialGoal`, `totalRaised` |
| Imagem de Capa, Motivo de Encerramento | `coverImageUrl`, `closingReason` |
| Status da campanha: Inativa, Ativa, Pausada, Concluída, Cancelada | `Inactive`, `Active`, `Paused`, `Completed`, `Cancelled` |
| IdCampanha, IdDoador, ValorDoacao, MetodoPagamento (Pix, Cartão) | `campaignId`, `donorId`, `amount`, `paymentMethod` (`Pix`, `Card`) |
| Status da doação: Pendente, Recebida, Recusada, Rejeitada, Estornada | `Pending`, `Received`, `Declined`, `Rejected`, `Refunded` |
| Comandos de Identidade | `ProvisionInitialManager`, `InviteManager`, `RegisterDonor` (no Keycloak), `AuthenticateUser` (no Keycloak), `ProvideDonorCpf` |
| Mensagens entre serviços (Fase 2) | `donor_profile_updated` (Identity → Donations) |
| Comandos de Campanhas | `CreateCampaign`, `EditCampaign`, `ActivateCampaign`, `DeactivateCampaign`, `PauseCampaign`, `ResumeCampaign`, `UpdateTotalRaised`, `CloseExpiredCampaign`, `CompleteCampaign`, `CancelCampaign`, `PublishUpdateNote` (fora do MVP) |
| Comandos de Doações | `RegisterDonationIntent`, `RequestPayment`, `ConfirmPayment`, `DeclinePayment`, `RejectDonation`, `RequestRefund`, `ConfirmRefund` |
| Read models | `ListTransparencyPanelCampaigns`, `MyDonations`, `GetCampaignDetails`, `ListManagerCampaigns`, `ListExpiredActiveCampaigns`, `GetCampaignDonationStatus`, `ListPaidDonationsByCampaign` |
