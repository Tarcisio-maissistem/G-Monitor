# Conciliação: observação "terminal sem TEF" e operador provável pelo caixa certo

## Problema
Casa de Carnes J.Kastros, 02/12/2026: o cliente reclamou de 4 vendas "Só no sistema"
(19/11 R$ 42,23; 26/11 R$ 6,98 e 2 × R$ 95,99). Não era erro: o pinpad de um terminal queimou e
o TEF ficou desligado nele de 18/11 a 26/11 17:40. A operadora escolheu "TEF" por hábito e o
GDOOR fechou a venda sem chamar o TEF. A tela acusava venda por venda, sem explicar.

Segundo achado: o "Provável" de "Cobrou e não virou venda" apontava a operadora errada. A tela
supunha PDV do portal = caixa do GDOOR pelo número, mas na loja eles são invertidos (PDV 001 =
caixa 002, 999 de 999 transações casadas em nov/2026). A cobrança de R$ 80,95 de 29/11 saiu como
"Provável: JESSICA" e era do caixa da CAMILA.

## Objetivo
1. Venda "Só no sistema" lançada num caixa que estava há 24 h ou mais sem nenhum TEF válido ganha
   a observação "Terminal sem TEF: este caixa não passava TEF desde dd/mm".
2. O operador provável usa o caixa APRENDIDO pelas transações que casaram no período, não o número.

## Fora do escopo
- Mudar o casamento (matcher) ou os totais. A venda continua listada; só ganha a explicação.
- Corrigir a hora do pagamento gravada 3 h adiantada pelo agente (por isso a tela mostra só o dia).
