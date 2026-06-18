# F3 — Dashboard

**Status:** concluída

## Dependências
- F1 (layout base)
- B4 (meses — API dashboard)

## Funcionalidades
- 4 cards: Saldo Atual, Gasto no Mês, Receitas do Mês, Parcelas a Vencer
- Lista das últimas transações (5 últimas)
- Lista de próximas contas fixas a vencer

## Critérios de aceite
- [x] Cards exibem valores reais da API do mês atual
- [x] Estado de loading exibido enquanto carrega
- [x] Estado de empty state se não houver dados
- [x] Visual consistente com protótipo Pencil

## Implementação
- `src/pages/Dashboard.tsx` — carrega GET /meses (pega o primeiro), GET /meses/:id (dashboard), GET /contas-fixas?ativas=true
- Grid de 4 cards, lista de contas fixas à direita
- Tratamento de estados vazio e erro
