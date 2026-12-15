# Bounded Contexts: Conexão Solidária

> Um Bounded Context Canvas por bounded context, no modelo do [DDD Crew](https://github.com/ddd-crew/bounded-context-canvas). Mostra cada contexto **por dentro**: propósito, classificação estratégica, mensagens que entram e saem, linguagem e decisões de negócio. Para ver como os contextos se ligam, veja o [Bounded Context Map](bounded-context-map.md).
>
> Gerado por [`tools/bounded-context-canvas.py`](../../tools/bounded-context-canvas.py). Ao mudar uma regra, atualize os dados no script e rode `python3 tools/bounded-context-canvas.py`.

## Identidade e Acesso (`Identity`)

![Canvas Identidade e Acesso](img/canvas-identity.png)

**Propósito:** Permitir que doadores se cadastrem e que gestores e doadores entrem na plataforma com a permissão certa.

| Classificação estratégica | |
|---|---|
| Domínio | Generic |
| Modelo de negócio | Compliance (segurança e dados pessoais) |
| Evolução | Commodity (Keycloak) |

**Papéis no domínio:** Gateway: porta de entrada de todos os usuários; Enforcer: define quem pode gerenciar campanhas

**Comunicação de entrada**

| Quem | Mensagem |
|---|---|
| Visitante | Cadastrar doador nas páginas do Keycloak (RegisterDonor) |
| Doador | Informar CPF na primeira doação (ProvideDonorCpf) |
| Gestor ONG | Convidar gestor (InviteManager) |
| Doador / Gestor ONG | Autenticar (AuthenticateUser) |
| Implantação | Provisionar primeiro gestor (ProvisionInitialManager) |

**Comunicação de saída**

| Para | Mensagem |
|---|---|
| Campanhas | JWT com a role GestorONG ou Doador |
| Doações | JWT com o id do doador |
| Doações | Evento CPF do Doador Informado (id, nome e CPF) |
| Keycloak | Criar usuário e enviar convite por e-mail |

**Linguagem ubíqua**

| Termo | Significado |
|---|---|
| Doador | Usuário público que se cadastra e doa |
| GestorONG | Usuário da ONG que gerencia campanhas |
| Visitante | Pessoa sem login; não é role |
| Convite de Gestor | E-mail para o novo gestor definir a senha |
| Realm | Configuração de usuários e roles no Keycloak |

**Decisões de negócio**

- E-mail único; CPF com dígito verificador válido e único
- CPF pedido uma vez só, na primeira doação; não muda depois
- Cadastro público só cria Doador, nunca GestorONG
- Primeiro GestorONG vem no import do realm, com senha temporária
- Novos gestores só entram por convite
- Senha guardada só como hash, no Keycloak

**Premissas:** Keycloak roda no próprio cluster; Login com Google entra no MVP

**Métricas de verificação:** Cadastros recusados por CPF ou e-mail repetido; Tentativas de acesso negadas (401/403)

**Questões em aberto:** RF3 cita BCrypt; o Keycloak usa Argon2 por padrão (ADR 0001)

---

## Campanhas (`Campaigns`)

![Canvas Campanhas](img/canvas-campaigns.png)

**Propósito:** Permitir que a ONG crie e gerencie campanhas de arrecadação e mostre publicamente quanto cada uma arrecadou.

| Classificação estratégica | |
|---|---|
| Domínio | Core |
| Modelo de negócio | Engajamento (atrair e manter doadores) |
| Evolução | Sob medida (custom built) |

**Papéis no domínio:** Execution: ciclo de vida da campanha; Analysis: Painel de Transparência (read model)

**Comunicação de entrada**

| Quem | Mensagem |
|---|---|
| Gestor ONG | Criar, editar, ativar, inativar, pausar, retomar, concluir e cancelar campanha |
| Agendador | Encerrar campanha vencida (CloseExpiredCampaign) |
| Doações | Doação Recebida: somar no total (UpdateTotalRaised) |
| Doações | Doação Estornada: indicar estorno no painel |
| Visitante | Consultar o Painel de Transparência |

**Comunicação de saída**

| Para | Mensagem |
|---|---|
| Doações | Campanha Ativada, Pausada, Retomada, Inativada, Concluída, Cancelada |
| Doações | Status da campanha para aceitar ou recusar doação |

**Linguagem ubíqua**

| Termo | Significado |
|---|---|
| Campanha | Ação de arrecadação com meta e período |
| Meta Financeira | Valor-alvo, maior que zero |
| Valor Total Arrecadado | Soma das doações recebidas |
| Campanha Inativa | Criada, mas ainda não publicada |
| Campanha Pausada | Visível no painel, sem aceitar doação |
| Painel de Transparência | Lista pública de campanhas e totais |

**Decisões de negócio**

- DataFim não pode estar no passado; meta maior que zero
- Nasce Ativa por padrão, ou Inativa para preparar
- Edição R1 a R4: com doações, meta só aumenta e DataFim só prorroga
- Inativar só sem doações; pausar mantém no painel
- Meta 100% não encerra; ao atingir a DataFim conclui sozinha
- Concluída e Cancelada são estados finais
- Painel: Ativas e Pausadas; filtro para encerradas; Inativa nunca aparece

**Premissas:** O total só muda por eventos vindos de Doações

**Métricas de verificação:** Campanhas que atingem a meta; Tempo até o painel mostrar uma doação recebida

**Questões em aberto:** Onde guardar a imagem de capa (ADR da Fase 2)

---

## Doações (`Donations`)

![Canvas Doações](img/canvas-donations.png)

**Propósito:** Receber doações para as campanhas, cobrar pelo gateway e garantir que cada doação conte uma única vez e volte ao doador se a campanha for cancelada.

| Classificação estratégica | |
|---|---|
| Domínio | Core |
| Modelo de negócio | Receita (arrecadação da ONG) |
| Evolução | Sob medida (custom built) |

**Papéis no domínio:** Execution: intenção, pagamento e estorno; Gateway: integração com o gateway de pagamento

**Comunicação de entrada**

| Quem | Mensagem |
|---|---|
| Identidade | CPF do Doador Informado (cópia local do doador) |
| Doador | Registrar intenção de doação (RegisterDonationIntent) |
| Doador | Consultar Minhas Doações |
| Gateway de Pagamento | Pagamento aprovado ou recusado; estorno confirmado |
| Campanhas | Campanha Cancelada: solicitar estorno das doações pagas |
| Campanhas | Mudanças de status da campanha |

**Comunicação de saída**

| Para | Mensagem |
|---|---|
| Gateway de Pagamento | Solicitar pagamento (Pix ou Cartão) |
| Gateway de Pagamento | Solicitar estorno |
| Campanhas | Doação Recebida |
| Campanhas | Doação Estornada |

**Linguagem ubíqua**

| Termo | Significado |
|---|---|
| Intenção de Doação | Pedido de doação; ainda não soma |
| Doação Recebida | Pagamento aprovado; soma no total |
| Doação Estornada | Devolvida porque a campanha foi cancelada |
| Método de Pagamento | Pix ou Cartão |
| Minhas Doações | O que o doador vê das próprias doações |

**Decisões de negócio**

- Só doa quem já informou o CPF
- Valor mínimo de R$ 1,00
- Só aceita doação para campanha Ativa, não pausada, dentro do período
- Pix expira em 30 minutos
- A ONG não guarda os dados do cartão
- Cada doação soma uma única vez e é estornada uma única vez
- Cancelamento estorna automaticamente as doações pagas
- O doador vê só as próprias doações

**Premissas:** Gateway simulado no MVP; Estorno de pagamento aprovado sempre funciona no simulado

**Métricas de verificação:** Taxa de pagamentos aprovados; Tempo entre a intenção e a doação recebida

**Questões em aberto:** Como o aviso do Pix chega à plataforma (ADR da Fase 2)
