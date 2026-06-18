# F5 — Transações

**Status:** concluída

## Dependências
- F1 (layout base)
- B5 (transações — API)

## Funcionalidades
- Tabela com colunas: Descrição, Categoria, Data, Valor, Tipo
- Filtros: Todas / Entradas / Saídas
- Botão "Nova Transação" abre modal com formulário
- Dot colorido indicando tipo (verde = entrada, laranja = saída)

## Critérios de aceite
- [x] Tabela lista transações (com filtro por tipo)
- [x] Filtros funcionam (mudam query params da API)
- [x] Modal de criação: descrição, valor, tipo (toggle entrada/saída), categoria (select), data
- [x] Select de categorias filtrado por tipo (só entrada ou só saída)
- [x] Criar transação atualiza saldo no backend e na lista
- [x] Visual consistente com protótipo Pencil

## Implementação
- `src/pages/Transacoes.tsx` — filtros por tipo, grid de colunas, modal com toggle entrada/saída
- Grid de colunas: 280px, 140px, 100px, 120px, 100px, 80px
- Select de categorias filtra por tipo selecionado
- Botão excluir com confirmação
