# Design

- `quemLancou.ts`
  - `semTefDesde(anterior, quando, 24h)` (pura): devolve o dia do último TEF válido do caixa quando
    o intervalo até a venda é de 24 h ou mais. A loja fecha ~12 h por noite; 24 h sem TEF num caixa
    que vende TEF o dia todo só acontece com o TEF parado. Sem TEF anterior em 45 dias: não afirma.
  - A consulta busca o último pagamento `TEF %` positivo do MESMO caixa antes de cada problema,
    excluindo os próprios problemas (3 vendas seguidas sem TEF não se validam entre si).
  - `mapaPdvCaixa(pares)` (pura): voto das transações conciliadas (PDV do extrato × caixa do
    pagamento casado), amostra de 400. `operadorProvavel` recebe o caixa aprendido; sem ele, mantém
    o comportamento antigo (mesmo número, depois qualquer caixa da hora).
- `routes.ts`: passa os conciliados para `anexarQuemLancou`.
- Tela (`ExtratoConciliacao.tsx`): linha âmbar com a observação. Sem migration.

## Prova
- 9 testes em `quemLancou.test.ts` (3 de `semTefDesde`, 2 de `mapaPdvCaixa`, 1 do caixa aprendido).
- Consulta rodada (só leitura) no banco de produção em 02/12: as 4 vendas reais devolvem
  "sem TEF desde 17/11"; duas vendas TEF normais de controle não devolvem nada.

## Prática de mercado
Não se aplica: é explicação de um alerta próprio, sem regra de negócio nova.
