---
name: G-Monitor
description: Painel de gestão do lojista Gdoor com visual de cédula — número gravado em relevo sobre papel de segurança.
colors:
  laranja-gdoor: "#ff8a00"
  laranja-claro: "#ffa94d"
  laranja-botao: "#c8500a"
  laranja-fundo: "#a83f06"
  laranja-barra: "#f08020"
  laranja-link-papel: "#b84a08"
  menu: "#04141a"
  menu-2: "#0b2630"
  menu-borda: "#163842"
  fundo: "#071b21"
  cartao: "#0e2a31"
  cartao-luz: "#133641"
  sub: "#0a2228"
  realce: "#17404b"
  borda: "#21505b"
  texto: "#ecf4ef"
  texto-2: "#c9dad5"
  texto-3: "#9db6b2"
  texto-4: "#86a09d"
  papel-fundo: "#d9e6d9"
  papel-cartao: "#f1f8f0"
  papel-cartao-luz: "#fafdf9"
  papel-sub: "#e4efe3"
  papel-realce: "#d3e2d2"
  papel-borda: "#b7ccb7"
  papel-texto: "#10302d"
  papel-texto-2: "#2b4a45"
  papel-texto-3: "#4a665f"
  papel-texto-4: "#4e6961"
  entrada: "#4ade80"
  saida: "#f87171"
  alerta: "#fbbf24"
  total: "#7cb0ff"
  entrada-papel: "#047857"
  saida-papel: "#b91c1c"
  alerta-papel: "#7d5a00"
  total-papel: "#1d4ed8"
  tinta-azul: "#3f7fe0"
  tinta-azul-claro: "#6fa2ee"
  tinta-verde: "#12a877"
  tinta-vermelho: "#e25555"
  tinta-cinza: "#8fa3a8"
typography:
  display:
    fontFamily: "'Besley Variable', Georgia, 'Times New Roman', serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: "2.25rem"
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "'Besley Variable', Georgia, 'Times New Roman', serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.012em"
  title:
    fontFamily: "'Besley Variable', Georgia, 'Times New Roman', serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: "1.5rem"
    letterSpacing: "-0.012em"
  valor:
    fontFamily: "'Besley Variable', Georgia, 'Times New Roman', serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: "2rem"
    letterSpacing: "-0.012em"
  body:
    fontFamily: "'Hanken Grotesk Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.25rem"
  label:
    fontFamily: "'Hanken Grotesk Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: "1rem"
    letterSpacing: "0.025em"
rounded:
  sm: "4px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.laranja-botao}"
    textColor: "#ffffff"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.laranja-fundo}"
    textColor: "#ffffff"
  chip:
    backgroundColor: "{colors.realce}"
    textColor: "{colors.texto}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  chip-ativo:
    backgroundColor: "{colors.laranja-botao}"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  cartao-kpi:
    backgroundColor: "{colors.cartao}"
    textColor: "{colors.texto}"
    rounded: "{rounded.lg}"
    padding: "16px"
  cartao-painel:
    backgroundColor: "{colors.cartao}"
    textColor: "{colors.texto}"
    rounded: "{rounded.xl}"
    padding: "20px"
  campo:
    backgroundColor: "{colors.sub}"
    textColor: "{colors.texto}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  nav-item:
    backgroundColor: "{colors.menu}"
    textColor: "{colors.texto-2}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  nav-item-ativo:
    backgroundColor: "{colors.realce}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  barra-progresso:
    backgroundColor: "{colors.laranja-barra}"
    rounded: "{rounded.full}"
    height: "6px"
---

# Design System: G-Monitor

## Overview

**Creative North Star: "A Cédula"**

O número da loja é tratado como valor impresso em dinheiro: gravado, em relevo, sobre papel de segurança. O painel é escuro por padrão — azul-petróleo profundo, a cor da tinta de cédula — e tem um tema claro opcional em papel-moeda verde-claro. O laranja do Gdoor entra como tinta de destaque: marca, ação e o desenho fino de guilhochê.

A profundidade vem de camadas, não de enfeite: cada cartão é uma folha com um fio de luz no topo e uma sombra caída logo abaixo. Os números e os títulos usam uma Clarendon (Besley) com um leve relevo de gravura; todo o resto da interface usa uma sem serifa discreta (Hanken Grotesk). Nos gráficos, barras e fatias ganham bisel, e as barras levam hachura fina, como área entintada de uma gravura.

O público é o dono da loja, no celular e no computador com o mesmo peso. Por isso a regra de fundo é simples: o número vem primeiro e a textura nunca passa por cima dele.

**Key Characteristics:**
- Escuro é o padrão; claro é opção. Menu lateral e barra superior ficam escuros nos dois temas.
- Laranja Gdoor = marca e ação. Verde, vermelho, amarelo e azul têm significado fixo nos relatórios.
- Números e títulos em Besley com relevo; interface em Hanken Grotesk.
- Linha fina é a única textura: guilhochê, trama ondulada do fundo e hachura das barras.
- Cartões em camadas: degradê leve, fio de luz no topo, sombra caída.
- Ícones desenhados em traço único (lucide), nunca emoji.

## Colors

Uma paleta de tinta e papel: fundo petróleo frio, papel verde-claro, e um único laranja quente por cima. As cores de significado (régua dos relatórios) ficam separadas da cor de marca.

### Primary
- **Laranja Gdoor** (`laranja-gdoor`): a tinta de destaque. Nome do produto no menu, guilhochê, anel de foco, cursor de texto, seleção de texto.
- **Laranja Claro** (`laranja-claro`): links e ícone do item ativo sobre fundo escuro.
- **Laranja de Botão** (`laranja-botao` → `laranja-fundo`): fundo de botão e de filtro ativo, em degradê de cima para baixo. É mais escuro que o laranja da marca para o texto branco ficar legível (4,56:1 medido no topo, 6,2:1 na base).
- **Laranja de Barra** (`laranja-barra`): barras de progresso do ranking e das formas de pagamento.
- **Laranja de Link no Papel** (`laranja-link-papel`): links no tema claro.

### Secondary
A régua dos relatórios. Cada cor tem dois tons: um claro para o tema escuro e um fechado para o papel.
- **Verde Entrada** (`entrada` / `entrada-papel`): dinheiro que entrou, pago, real.
- **Vermelho Saída** (`saida` / `saida-papel`): dinheiro que saiu, vencido, negativo, queda.
- **Amarelo Alerta** (`alerta` / `alerta-papel`): atenção, a vencer, estimativa. No papel vira um ocre fechado, de propósito longe do laranja de ação.
- **Azul Total** (`total` / `total-papel`): totais e o indicador principal da tela.

### Tertiary
As tintas dos gráficos de barra: **Azul** (`tinta-azul`, total), **Azul Claro** (`tinta-azul-claro`), **Verde** (`tinta-verde`, entrada), **Vermelho** (`tinta-vermelho`, saída) e **Cinza** (`tinta-cinza`, período anterior). São as mesmas nos dois temas. As fatias de forma de pagamento têm cor própria por forma (definida em `src/lib/paymentColors.ts`) e não entram aqui.

### Neutral
- **Petróleo** (`fundo`, `sub`, `cartao`, `cartao-luz`, `realce`, `borda`): do mais fundo ao mais alto no tema escuro. `fundo` é a mesa, `cartao` é a folha, `cartao-luz` é o topo iluminado da folha, `sub` é cabeçalho de tabela e campo, `realce` é hover e trilho de barra.
- **Papel-moeda** (`papel-fundo`, `papel-sub`, `papel-cartao`, `papel-cartao-luz`, `papel-realce`, `papel-borda`): os mesmos papéis no tema claro.
- **Texto** (`texto` a `texto-4`, `papel-texto` a `papel-texto-4`): quatro degraus, do valor ao detalhe.
- **Menu** (`menu`, `menu-2`, `menu-borda`): menu lateral e barra superior, iguais nos dois temas.

### Named Rules
**A Regra da Régua.** Verde é entrada, vermelho é saída ou negativo, amarelo é alerta, azul é total. A mesma cor significa a mesma coisa em todas as telas. Nenhuma delas é usada como enfeite.

**A Regra do Laranja.** Laranja é marca e ação: botão, filtro ativo, link, foco, guilhochê. A única exceção são as barras de progresso do ranking e das formas de pagamento, laranja por decisão do dono. Laranja nunca significa alerta — alerta é amarelo.

**A Regra do Menu Escuro.** Menu lateral e barra superior usam sempre as tintas do tema escuro, mesmo com o tema claro ligado.

**A Regra do Véu.** No tema escuro, fundo de selo ou de aviso é a própria cor com 14% a 26% de opacidade, e o texto usa o tom claro da mesma cor. Pastel claro com texto claro por cima não se usa.

**A Regra do Quarto Degrau.** `texto-4` e `papel-texto-4` só vão sobre cartão. Direto sobre o fundo do papel o contraste cai para 4,05:1; ali o mínimo é o terceiro degrau.

## Typography

**Display Font:** Besley Variable (reserva: Georgia, Times New Roman)
**Body Font:** Hanken Grotesk Variable (reserva: fontes de sistema)

**Character:** Uma Clarendon de cédula para tudo que é valor ou título, e uma sem serifa calma para o resto. As duas são servidas pelo próprio painel, sem depender de site de fontes.

### Hierarchy
- **Display** (700, 30px / 36px; 24px no celular): o valor do indicador principal — o "valor de face" da tela.
- **Valor** (700, 24px / 32px; 16px no celular, 18px no cartão compacto): o número dos demais indicadores.
- **Headline** (700, 24px; 20px no celular, entrelinha 1,25): título da página.
- **Title** (600, 16px / 24px): título de cartão e de seção.
- **Body** (400, 14px / 20px): texto de interface, tabelas, itens de menu. 600 para o item ativo e para valores em linha.
- **Label** (400, 12px / 16px; 11px no celular para rótulo de indicador; maiúsculas com espaçamento 0,025em): rótulo de indicador, cabeçalho de tabela e rótulo de campo. Sem maiúsculas, é também a linha de apoio abaixo do valor.

### Named Rules
**A Regra da Gravura.** Tudo em Besley leva o relevo: no escuro, sombra curta embaixo e um fio de luz em cima; no papel, luz embaixo e um fio de sombra em cima. Texto em Hanken nunca leva relevo.

**A Regra do Algarismo.** Em Besley os algarismos são alinhados pela altura, mas não tabulares — o zero tabular da Besley sai fino. Em tabela (Hanken) os algarismos são tabulares, para as colunas de valor alinharem.

**A Regra do Rótulo.** Maiúsculas pequenas servem para nomear um dado: rótulo de indicador, cabeçalho de coluna, rótulo de campo. Não se usam como chamada acima de título.

## Layout

Menu lateral fixo de 224px à esquerda e conteúdo à direita, limitado a 1280px e centralizado. Abaixo de 1024px o menu vira gaveta e entra uma barra superior de 48px com o título da tela, a empresa, o tema, o sino e o botão de sair.

Os indicadores ficam em grade: sempre 2 colunas no celular (nunca 1), 3 a partir de 640px e de 2 a 6 no computador. No celular o indicador principal ocupa a linha toda, e um cartão que sobraria sozinho no fim também.

Ritmo de espaço em passos de 4px: 12px de margem de página no celular e 24px a partir de 640px; 16px a 20px entre blocos; 8px entre cartões no celular e 16px no computador; 12px a 20px por dentro dos cartões. Célula de tabela: 12px nos lados, 8px em cima e embaixo. A densidade é de painel de trabalho: muita informação por tela, sem áreas vazias decorativas.

## Elevation & Depth

Sistema em camadas. Cada superfície é uma folha levantada: borda de 1px, degradê leve nos primeiros 56px, um fio de luz por dentro do topo, uma linha escura de 1px colada embaixo e uma sombra larga e recuada que cai para baixo. A luz vem sempre de cima.

### Shadow Vocabulary
- **Folha** (`inset 0 1px 0 rgba(255,255,255,.07), 0 1px 0 rgba(0,0,0,.45), 0 14px 24px -16px rgba(0,0,0,.85)`): todo cartão em repouso. No papel a mesma estrutura usa branco puro no fio de luz e verde-escuro (`rgba(16,48,45,…)`) na sombra.
- **Folha Alta** (`inset 0 1px 0 rgba(255,255,255,.10), 0 2px 0 rgba(0,0,0,.45), 0 22px 30px -16px rgba(0,0,0,.9)`): cartão clicável em hover, janelas, menus suspensos e balão de gráfico.
- **Gravura** (`text-shadow: 0 1px 0 rgba(0,0,0,.8), 0 2px 3px rgba(0,0,0,.5), 0 -1px 0 rgba(255,255,255,.18)`): relevo dos números e títulos em Besley.
- **Tecla** (`inset 0 1px 0 rgba(255,255,255,.22), 0 1px 0 rgba(0,0,0,.35), 0 8px 14px -8px rgba(168,63,6,.7)`): botão laranja; ao pressionar vira `inset 0 2px 3px rgba(0,0,0,.3)`.
- **Rebaixo** (`inset 0 1px 2px rgba(0,0,0,.22)`; `.35` no trilho de barra): campos e trilhos de barra de progresso ficam afundados.
- **Bisel** (filtro SVG `#gm-relevo`, luz especular vinda do alto à esquerda): barras e fatias dos gráficos.

### Named Rules
**A Regra da Luz de Cima.** Fio de luz no topo, sombra embaixo — em cartão, botão, barra, texto gravado e gráfico. Nada é iluminado por outro lado.

**A Regra do Degrau.** O que é clicável sobe 2px e passa de Folha para Folha Alta em 180ms (`cubic-bezier(.16,1,.3,1)`); botão laranja afunda 1px ao pressionar. Com movimento reduzido ligado no aparelho, nada disso anima.

## Shapes

Cantos suaves e contidos: 4px em botões, campos e selos; 8px em indicadores, itens de menu e balões; 12px nos painéis grandes (gráficos, ranking, tabelas, janelas); pílula completa em filtros de período, barras de progresso e seus trilhos. Toda superfície tem borda de 1px na cor da borda do tema.

A forma que assina o sistema é a linha fina ondulada, em três usos:
- **Roseta de guilhochê**: 20 curvas fechadas, só no indicador principal, recortada no canto superior direito do cartão.
- **Faixa de guilhochê**: 9 ondas atrás do nome do produto, no cabeçalho do menu.
- **Trama do fundo**: duas ondas cruzadas, quase invisíveis (5% a 9% de opacidade), presas à tela enquanto o conteúdo rola.

O guilhochê é laranja a 30% de opacidade (28% e um laranja mais fechado no papel), com traço de 0,45 a 0,7px que não engrossa ao ampliar. Nas barras de gráfico e de progresso a mesma ideia aparece como hachura diagonal fina.

## Components

### Buttons
Tecla de tinta laranja, com volume.
- **Shape:** canto de 4px (8px nas variantes pequenas com ícone).
- **Primary:** degradê de `laranja-botao` para `laranja-fundo`, texto branco 14px, 8px × 16px, sombra Tecla.
- **Hover / Focus:** clareia 8% no hover; afunda 1px ao pressionar; desativado a 50% de opacidade. Foco de teclado: contorno de 2px em `laranja-gdoor`, afastado 2px — vale para tudo que recebe foco.
- **Sair:** botão escuro de largura cheia no rodapé do menu, que fica vermelho no hover.

### Chips
- **Style:** pílula, texto de 12px, 4px × 10px. Em repouso usa `realce`; hover usa `borda`.
- **State:** o filtro ativo vira laranja de botão com texto branco.
- **Selos de situação:** canto de 4px, 12px peso 500, 2px × 8px. Fundo é véu da cor da régua, texto no tom claro da mesma cor (Regra do Véu).

### Cards / Containers
- **Corner Style:** 8px no indicador, 12px no painel.
- **Background:** degradê de `cartao-luz` para `cartao` nos primeiros 56px.
- **Shadow Strategy:** Folha em repouso, Folha Alta em hover e em janelas.
- **Border:** 1px em `borda`. O indicador principal leva borda azul (azul = total).
- **Internal Padding:** 12px no celular e 16px no computador para indicadores; 20px para painéis.
- **Indicador:** rótulo em maiúsculas pequenas, valor em Besley na cor da régua, linha de apoio de 12px. O ícone de informação abre um balão escuro por toque.

### Inputs / Fields
- **Style:** fundo `sub` (no papel, `papel-cartao-luz`), borda de 1px, canto de 4px, sombra Rebaixo, texto de 14px.
- **Focus:** contorno laranja de 2px; cursor de texto laranja. Caixas de marcar usam o laranja de botão.

### Navigation
- **Menu lateral:** 224px, degradê escuro, linha de borda e sombra à direita. Itens de 14px com ícone de 17px (traço 1,75) à esquerda, canto de 8px, 2px entre itens.
- **Estados:** repouso em `texto-2` sobre o menu; hover em `menu-2`; ativo em placa levantada (degradê de `realce`, fio de luz, sombra curta), texto branco 600 e ícone em `laranja-claro`.
- **Celular:** barra superior de 48px; o menu entra como gaveta em 200ms sobre um véu preto a 40%.

### Barra de Progresso
Trilho afundado de 6px em pílula; preenchimento em `laranja-barra` com degradê, hachura diagonal de 1px a cada 4px e fio de luz no topo.

### Gráficos
Barras recebem a tinta da régua com hachura e bisel; fatias recebem só o bisel. Eixos e legendas em `texto-3`, grade em `borda` a 60%. O balão segue o cartão: `cartao-luz`, borda de 1px, canto de 8px, Folha Alta.

### Tabelas
Cabeçalho em `sub` com rótulo em maiúsculas de 12px; linhas separadas por 1px em `borda`; valores alinhados à direita com algarismos tabulares.

## Do's and Don'ts

### Do:
- **Do** manter a régua: verde entrada, vermelho saída ou negativo, amarelo alerta, azul total — em toda tela nova.
- **Do** usar laranja só para marca, ação e foco (e para as barras de progresso, já decididas).
- **Do** pôr valores e títulos em Besley com o relevo de Gravura, e todo o resto em Hanken Grotesk.
- **Do** montar todo cartão como folha: borda de 1px, fio de luz no topo, sombra Folha.
- **Do** guardar a roseta para um único indicador por tela — o número principal.
- **Do** conferir toda cor nova nos dois temas; o tema claro é papel verde-claro.
- **Do** manter os indicadores em 2 colunas no celular.
- **Do** usar ícones lucide de traço único (1,75) no menu e nos botões.

### Don't:
- **Don't** usar laranja para alerta nem amarelo para ação.
- **Don't** acrescentar outra textura (ruído, granulado, foto, padrão geométrico). Linha fina — guilhochê, trama e hachura — é a única.
- **Don't** deixar guilhochê ou hachura passar por cima de um número ou competir com ele; a opacidade fica perto de 30%.
- **Don't** clarear o menu lateral ou a barra superior no tema claro.
- **Don't** pôr fundo pastel claro com texto claro no tema escuro; use o véu da própria cor.
- **Don't** usar o laranja vivo da marca como fundo de texto branco; fundo de botão é o laranja de botão.
- **Don't** usar algarismos tabulares em Besley.
- **Don't** usar emoji como ícone de interface.
- **Don't** mostrar dado de cliente em material de demonstração; use números fictícios rotulados.
