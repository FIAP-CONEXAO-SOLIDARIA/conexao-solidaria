# HTMLs dos protótipos

Visão geral das telas, com imagens: [docs/frontend](../../README.md).

Aqui ficam os HTMLs em pt-BR, que abrem direto no navegador. A tabela abaixo lista a primeira versão desktop, feita à mão; a exportada do Stitch está em [`stitch-export/`](stitch-export/).

Projeto no Google Stitch: [Conexão Solidária - Protótipo](https://stitch.withgoogle.com/projects/17447280756310447945) (privado; design system "Apple style" com a regra de cor abaixo).

Arquivo no Figma: [Conexão Solidária - Protótipo](https://www.figma.com/design/4mZRkvugLAofpB7bcIbJul), montado a partir do HTML exportado do Stitch, que está em [`stitch-export/`](stitch-export/). As versões mobile (390 px) estão em [`stitch-export/mobile/`](stitch-export/mobile/) e, no Figma, ao lado das desktop. É web responsivo, não aplicativo: menu hambúrguer, sem barra de abas inferior.

Alguns HTMLs têm um comentário no topo indicando ajuste feito depois da exportação, porque o arquivo exportado pelo Stitch não trazia as últimas edições.

## Diretiva visual (aprovada na v3.2)

- Estilo Apple simples: muito espaço em branco, fonte Inter, hierarquia por tamanho, peso e espaço.
- **Cor só com função, sem sobreposições.** O acento azul-petróleo `#0A6E8A` aparece só no botão principal (Doar, Cadastrar, Salvar), no preenchimento das barras de progresso, em links e no foco.
- Nada de gradientes, vidro ou overlays sobre fotos, sombras coloridas ou selos coloridos. Status é um ponto pequeno cinza; vermelho só para **Cancelada**.
- Translucidez só no menu fixo (branco neutro).
- Fotos limpas, sem rostos de crianças de frente.

A base comum está em [`assets/estilo.css`](assets/estilo.css).

## Cadastro, login e CPF

- **Cadastro, login e Google** ficam nas páginas do **Keycloak**, com o tema do projeto. As telas abaixo são a referência desse tema. O cadastro não pede CPF.
- **CPF na primeira doação:** todo doador informa o CPF uma única vez, no painel de doação, com máscara e validação: [desktop](stitch-export/campanha-detalhe-doar-primeira-doacao.html) e [mobile](stitch-export/mobile/campanha-detalhe-doar-primeira-doacao.html). Nas doações seguintes o campo não aparece.
- **Alteração de CPF** só via suporte da ONG; não há tela de perfil no MVP.
- A versão anterior do cadastro, com CPF, está em [`arquivo-2026-12-15-cadastro-com-cpf/`](arquivo-2026-12-15-cadastro-com-cpf/).

## Telas

| Tela | Quem usa | Arquivos |
|---|---|---|
| Painel de Transparência | Visitante | [HTML](painel-transparencia-v3-2-desktop.html) · [PNG](painel-transparencia-v3-2-desktop.png) |
| Keycloak – Cadastro (tema) | Visitante | [HTML](cadastro-doador.html) · [PNG](cadastro-doador.png) |
| Keycloak – Login (tema Conexão Solidária) | Doador, GestorONG | [HTML](login.html) · [PNG](login.png) |
| Detalhe da campanha + doar | Doador | [HTML](campanha-detalhe-doar.html) · [PNG](campanha-detalhe-doar.png) |
| Detalhe + doar, primeira doação (com CPF) | Doador | [HTML](campanha-detalhe-doar-primeira-doacao.html) · [PNG](campanha-detalhe-doar-primeira-doacao.png) |
| Pagamento Pix (QR, copia e cola, 30 min) | Doador | [HTML](pagamento-pix.html) · [PNG](pagamento-pix.png) |
| Minhas doações | Doador | [HTML](minhas-doacoes.html) · [PNG](minhas-doacoes.png) |
| Gestão de campanhas | GestorONG | [HTML](gestao-campanhas.html) · [PNG](gestao-campanhas.png) |
| Nova campanha | GestorONG | [HTML](campanha-nova.html) · [PNG](campanha-nova.png) |
| Editar campanha com doações (R2/R3 + motivo) | GestorONG | [HTML](campanha-editar.html) · [PNG](campanha-editar.png) |

Os PNGs foram gerados a partir do HTML com o Edge em modo headless (1280 px de largura, escala 2x). As fotos vêm do Stitch (`lh3.googleusercontent.com`) e precisam de internet para aparecer.
