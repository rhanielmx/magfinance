# F7 — Planejamento Mensal

**Status:** concluída

## Dependências
- F1 (layout base)
- B4 (meses — API)
- B5 (transações — API, para gasto real)

## Funcionalidades
- Seletor de mês (anterior / atual / próximo)
- 3 cards grandes: Orçado, Gasto, Restante
- Barras de progresso por categoria

## Critérios de aceite
- [x] Seletor de mês navega entre meses
- [x] Card Orçado mostra valor do mês (soma das contas fixas)
- [x] Card Gasto mostra soma das transações do mês
- [x] Card Restante = Orçado - Gasto (cor verde se positivo, vermelha se negativo)
- [x] Barras por categoria mostram gasto real vs orçado
- [x] Tela de onboarding para criar primeiro mês (se não houver nenhum)
- [x] Visual consistente com protótipo Pencil

## Implementação
- `src/pages/Planejamento.tsx` — seletor de mês com navegação, cards de resumo
- Barras de progresso proporcionais ao orçado
- Tela de onboarding: input de saldo inicial + botão "Iniciar Mês" (POST /meses)
