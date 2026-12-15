# Frontend: protótipos e diretiva visual

Protótipos das telas da Conexão Solidária, em desktop (1280 px) e mobile (390 px). São **páginas web responsivas, não um aplicativo**.

| Onde | Link | Acesso |
|---|---|---|
| **Figma** (versão de referência) | [Conexão Solidária - Protótipo](https://www.figma.com/design/4mZRkvugLAofpB7bcIbJul) | Depende do compartilhamento do arquivo no Figma |
| Google Stitch (origem das telas) | [Projeto no Stitch](https://stitch.withgoogle.com/projects/17447280756310447945) | Privado |
| HTMLs das telas | [`prototipos/stitch/`](prototipos/stitch/README.md) | Neste repositório |
| **Código** (design system e app Angular) | [`frontend/`](../../frontend/README.md) | Neste repositório; catálogo com `npm run storybook` |

No Figma, as páginas são **Público**, **Doador**, **Gestor** e **Design system** (cores, tipografia e componentes).

## Diretiva visual (v3.2)

- **Estilo Apple simples:** muito espaço em branco, fonte Inter, hierarquia por tamanho, peso e espaço.
- **Cor só com função:** o azul-petróleo `#0A6E8A` aparece no botão principal, nas barras de progresso, em links e no foco. Vermelho só em campanha cancelada e em erro de campo.
- **Sem sobreposições:** nada de gradientes, overlays em fotos ou selos coloridos. Status é um ponto pequeno cinza com texto.
- **Fotos** sem rostos de crianças de frente.
- **Responsivo:** no celular, menu hambúrguer, campanhas empilhadas em largura total e tabelas viram listas ou cards. Sem barra de abas nem elementos de aplicativo.

## Telas

As imagens vêm do Figma. O link do HTML abre o código no GitHub; para ver a página, baixe o repositório e abra o arquivo no navegador.

### Público

| Tela | Desktop | Mobile | HTML |
|---|---|---|---|
| Painel de Transparência | <a href="img/desktop/painel.png"><img src="img/desktop/painel.png" width="320" alt="Painel de Transparência, desktop"></a> | <a href="img/mobile/painel.png"><img src="img/mobile/painel.png" width="110" alt="Painel de Transparência, mobile"></a> | [desktop](prototipos/stitch/stitch-export/painel-transparencia.html)<br>[mobile](prototipos/stitch/stitch-export/mobile/painel-transparencia.html) |
| Cadastro (página do Keycloak com o nosso tema) | <a href="img/desktop/cadastro.png"><img src="img/desktop/cadastro.png" width="320" alt="Cadastro (página do Keycloak com o nosso tema), desktop"></a> | <a href="img/mobile/cadastro.png"><img src="img/mobile/cadastro.png" width="110" alt="Cadastro (página do Keycloak com o nosso tema), mobile"></a> | [desktop](prototipos/stitch/stitch-export/cadastro-doador.html)<br>[mobile](prototipos/stitch/stitch-export/mobile/cadastro-doador.html) |
| Login (página do Keycloak com o nosso tema) | <a href="img/desktop/login.png"><img src="img/desktop/login.png" width="320" alt="Login (página do Keycloak com o nosso tema), desktop"></a> | <a href="img/mobile/login.png"><img src="img/mobile/login.png" width="110" alt="Login (página do Keycloak com o nosso tema), mobile"></a> | [desktop](prototipos/stitch/stitch-export/login.html)<br>[mobile](prototipos/stitch/stitch-export/mobile/login.html) |

### Doador

| Tela | Desktop | Mobile | HTML |
|---|---|---|---|
| Detalhe + doar, primeira doação (pede o CPF) | <a href="img/desktop/primeira-doacao.png"><img src="img/desktop/primeira-doacao.png" width="320" alt="Detalhe + doar, primeira doação (pede o CPF), desktop"></a> | <a href="img/mobile/primeira-doacao.png"><img src="img/mobile/primeira-doacao.png" width="110" alt="Detalhe + doar, primeira doação (pede o CPF), mobile"></a> | [desktop](prototipos/stitch/stitch-export/campanha-detalhe-doar-primeira-doacao.html)<br>[mobile](prototipos/stitch/stitch-export/mobile/campanha-detalhe-doar-primeira-doacao.html) |
| Detalhe + doar, doações seguintes | <a href="img/desktop/detalhe-doar.png"><img src="img/desktop/detalhe-doar.png" width="320" alt="Detalhe + doar, doações seguintes, desktop"></a> | <a href="img/mobile/detalhe-doar.png"><img src="img/mobile/detalhe-doar.png" width="110" alt="Detalhe + doar, doações seguintes, mobile"></a> | [desktop](prototipos/stitch/stitch-export/campanha-detalhe-doar.html)<br>[mobile](prototipos/stitch/stitch-export/mobile/campanha-detalhe-doar.html) |
| Pagamento via Pix | <a href="img/desktop/pix.png"><img src="img/desktop/pix.png" width="320" alt="Pagamento via Pix, desktop"></a> | <a href="img/mobile/pix.png"><img src="img/mobile/pix.png" width="110" alt="Pagamento via Pix, mobile"></a> | [desktop](prototipos/stitch/stitch-export/pagamento-pix.html)<br>[mobile](prototipos/stitch/stitch-export/mobile/pagamento-pix.html) |
| Minhas doações | <a href="img/desktop/minhas-doacoes.png"><img src="img/desktop/minhas-doacoes.png" width="320" alt="Minhas doações, desktop"></a> | <a href="img/mobile/minhas-doacoes.png"><img src="img/mobile/minhas-doacoes.png" width="110" alt="Minhas doações, mobile"></a> | [desktop](prototipos/stitch/stitch-export/minhas-doacoes.html)<br>[mobile](prototipos/stitch/stitch-export/mobile/minhas-doacoes.html) |

### Gestor

| Tela | Desktop | Mobile | HTML |
|---|---|---|---|
| Gestão de campanhas | <a href="img/desktop/gestao.png"><img src="img/desktop/gestao.png" width="320" alt="Gestão de campanhas, desktop"></a> | <a href="img/mobile/gestao.png"><img src="img/mobile/gestao.png" width="110" alt="Gestão de campanhas, mobile"></a> | [desktop](prototipos/stitch/stitch-export/gestao-campanhas.html)<br>[mobile](prototipos/stitch/stitch-export/mobile/gestao-campanhas.html) |
| Nova campanha | <a href="img/desktop/nova-campanha.png"><img src="img/desktop/nova-campanha.png" width="320" alt="Nova campanha, desktop"></a> | <a href="img/mobile/nova-campanha.png"><img src="img/mobile/nova-campanha.png" width="110" alt="Nova campanha, mobile"></a> | [desktop](prototipos/stitch/stitch-export/campanha-nova.html)<br>[mobile](prototipos/stitch/stitch-export/mobile/campanha-nova.html) |
| Editar campanha | <a href="img/desktop/editar-campanha.png"><img src="img/desktop/editar-campanha.png" width="320" alt="Editar campanha, desktop"></a> | <a href="img/mobile/editar-campanha.png"><img src="img/mobile/editar-campanha.png" width="110" alt="Editar campanha, mobile"></a> | [desktop](prototipos/stitch/stitch-export/campanha-editar.html)<br>[mobile](prototipos/stitch/stitch-export/mobile/campanha-editar.html) |

## Decisões que afetam as telas

- **Cadastro, login e Google ficam nas páginas do Keycloak**, com o nosso tema. O cadastro não pede CPF. Ver o [ADR 0001](../arquitetura/adr/0001-keycloak-identidade.md).
- **O CPF é pedido uma única vez, na primeira doação**, com validação dos dígitos. Nas doações seguintes o campo não aparece.
- **Alterar o CPF só pelo suporte da ONG.** Não há tela de perfil no MVP.
- **A confirmar com a banca:** o RF3 pede CPF e senha no cadastro de doador. Aqui a senha fica no Keycloak e o CPF vem depois. A versão anterior do cadastro, com CPF, está [guardada](prototipos/stitch/arquivo-2026-12-15-cadastro-com-cpf/).

## Como as telas são feitas

1. **Google Stitch:** gera a tela a partir da diretiva visual.
2. **Figma:** a tela é montada com os componentes do design system. Menu, rodapé, botões e cores são unificados aqui.
3. **Repositório:** o HTML do Stitch é salvo em `prototipos/stitch/stitch-export/`.

Como o Figma é o passo final, ele vale quando houver diferença para o HTML.

**Skills de design usadas** (em [`.agents/skills/`](../../.agents/skills/)): `apple-design`, `frontend-design`, `ui-ux-pro-max`, `accessibility`, `stitch-generate-design` e `stitch-manage-design-system`.

## Pendências

- Ligar as telas no Figma (protótipo clicável).
- Desenhar o menu de três pontos da Gestão aberto.
