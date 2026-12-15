# ADR 0001: Keycloak como provedor de identidade

- **Status:** Aceito
- **Data:** 2026-12-15
- **Contexto de negócio:** Identidade e Acesso (`Identity`), ver [Bounded Contexts](../../negocio/bounded-context.md)

## Contexto

O enunciado pede autenticação com **JWT**, duas roles (`GestorONG` e `Doador`) e um cadastro público de doador com `NomeCompleto`, `Email` único, `CPF` com formato válido e `Senha` com hash (RF1 e RF3). Também queremos login com Google, e tudo precisa rodar no cluster Kubernetes local.

Identidade é um subdomínio **genérico**: não é o que diferencia a ONG, e escrever login, hash de senha, recuperação de senha e emissão de token à mão é caro e arriscado.

## Decisão

1. **Keycloak** (pod no cluster) é o provedor de identidade. Ele guarda as credenciais, emite o JWT com a role e cuida do login com Google (*identity brokering*).
2. **Cadastro, login e "esqueci a senha" usam as páginas do próprio Keycloak**, com o tema visual da Conexão Solidária. O front redireciona para o Keycloak (OpenID Connect, *Authorization Code + PKCE*) e recebe o token de volta. Não existe `POST /login` nem `POST /donors` nas nossas APIs: a senha nunca passa pelo nosso código.
3. Todo usuário que se cadastra (e-mail e senha ou Google) recebe a role **`Doador`** por padrão. O cadastro público nunca gera `GestorONG`.
4. O **Keycloak guarda só o que serve para autenticar** (e-mail, credencial, roles). O perfil do doador (`fullName`, `cpf`) fica no banco da `identity-api` (`identity-db`), ligado pelo id do usuário no Keycloak (`sub` do JWT).
5. **O CPF é pedido uma única vez, na primeira doação**, se o perfil ainda não tiver. A `identity-api` expõe `PUT /donors/me`, valida os dígitos verificadores e a unicidade do CPF, grava o perfil e publica `donor_profile_updated` (com `donorId`, `fullName` e `cpf`). Doações guarda uma cópia local e recusa a intenção de doação de quem ainda não tem CPF.
6. **O CPF não pode ser alterado** pela plataforma depois de gravado. Correção só pelo suporte, fora do MVP.
7. O primeiro `GestorONG` vem no JSON de import do realm (ConfigMap, senha via Secret) com senha temporária. Novos gestores são convidados por e-mail (`POST /managers` na `identity-api`, que chama o `execute-actions-email` do Keycloak; Mailpit como SMTP local).
8. As APIs só **validam o JWT** (assinatura, emissor, audiência e role). Erros seguem *Problem Details* (RFC 9457): 400 para entrada inválida, 401 sem token, 403 sem permissão e 409 para conflito (ex.: CPF já usado por outra conta).

## Desvios do enunciado (justificar no vídeo)

| Enunciado | Nossa decisão | Por quê |
|---|---|---|
| RF3: CPF informado no cadastro | CPF informado na **primeira doação** | Quem entra pelo Google não informa CPF; um caminho só para todos os doadores. A regra "não doa sem CPF válido" continua garantida no backend |
| RF3: senha com hash, "ex.: BCrypt" | Hash do Keycloak (PBKDF2 ou Argon2, conforme a versão) | O enunciado cita BCrypt só como exemplo. Se a banca exigir BCrypt, há extensão de hash para o Keycloak |
| RF3: "cadastro de doador" como API | Cadastro nas páginas do Keycloak | Senha não passa pelo nosso código; confirmação de e-mail e recuperação de senha prontas |

## Alternativas consideradas

- **Identidade própria em .NET (ASP.NET Identity + JWT):** atende o enunciado ao pé da letra, mas nos obrigaria a escrever e manter login, hash, recuperação de senha e login social. Descartada.
- **Auth0 ou Entra ID:** SaaS, não roda no cluster local. Descartada.
- **Tela de cadastro própria com `POST /donors`** (a `identity-api` cria o usuário pela Admin API do Keycloak): cumpre o RF3 literalmente, mas a senha passaria pela nossa API e teríamos dois caminhos de cadastro (formulário e Google). Descartada em 2026-12-15.
- **Nome e CPF como atributos do usuário no Keycloak, sem banco próprio:** mais simples, mas o agregado `User` do Event Storming sumiria e o perfil ficaria preso ao fornecedor. Descartada em 2026-12-15.
- **Login com usuário e senha na nossa API (*password grant*):** a senha passaria pela API e o fluxo está sendo descontinuado no OAuth 2.1. Descartada.

## Consequências

- **Positivas:** menos código de segurança; login com Google, confirmação de e-mail e recuperação de senha prontos; o CPF (dado pessoal) tem um dono só, a Identidade.
- **Negativas:** mais um pod pesado no cluster (Keycloak + o banco dele); o tema das páginas do Keycloak precisa ser feito para combinar com o front; o CPF passa a trafegar no broker (`donor_profile_updated`), então deve ser mascarado nos logs.
- **A fazer:** realm exportado no repositório (roles, client do front, Google como *Identity Provider*, tema); `identity-api` com `PUT /donors/me` e `POST /managers`.
