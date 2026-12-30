# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Donos e gerentes de lojas pequenas e médias (casa de carnes, ferragista) que usam o sistema Gdoor no balcão. Abrem o painel no celular, várias vezes ao dia, para acompanhar a loja de fora dela, e no computador do escritório para analisar com calma. Os dois aparelhos têm o mesmo peso (confirmado pelo dono do produto em 30/12/2026). Não são analistas: querem saber quanto vendeu, quem vendeu, o que entrou e o que saiu.

## Product Purpose
Painel de gestão que lê os dados do Gdoor da loja (vendas, pagamentos, contas a pagar e a receber, estoque) por um agente instalado no computador da loja e mostra faturamento, ranking de vendedores, formas de pagamento, fluxo de caixa, conferência de caixa, conciliação de cartão e fechamento mensal. Sucesso: o dono confia no número que vê e decide sem abrir o Gdoor.

## Positioning
É vendido pela Mais Sistem (revenda Gdoor) como complemento do Gdoor: os números vêm direto do banco da loja, sem digitação.

## Operating Context
Painel somente leitura para o lojista; 22 telas atrás de login; várias lojas por empresa (seletor de empresa). Dados chegam por sincronização periódica — a tela mostra o estado do agente. Textos em português do Brasil, valores em reais.

## Capabilities and Constraints
- React + Vite + Tailwind; gráficos em Recharts; sem biblioteca de componentes.
- As telas usam classes fixas do Tailwind; o tema é aplicado redefinindo essas classes em `src/styles.css`.
- Dois temas: escuro (padrão) e claro.

## Brand Commitments
- Laranja do Gdoor como cor de marca e de ação.
- Tema escuro como padrão; o claro continua como opção.
- Régua de cores dos relatórios: verde = entrada, vermelho = saída/negativo, amarelo = alerta, azul = total.
- Pedido do dono (30/12/2026): menos aparência genérica, mais profundidade/volume ("3D"), mais profissional. Fora esses três itens, o visual é livre.

## Evidence on Hand
Telas e dados reais existem em produção. Nada de dados de cliente em material de demonstração: usar números fictícios rotulados.

## Product Principles
1. O número vem primeiro; enfeite nunca atrapalha a leitura.
2. A mesma cor significa a mesma coisa em todas as telas.
3. Celular e computador são igualmente importantes.
4. O lojista não é analista: rótulos em linguagem de balcão.
