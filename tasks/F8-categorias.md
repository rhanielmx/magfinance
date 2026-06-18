# F8 — Categorias

**Status:** concluída

## Dependências
- F1 (layout base)
- B2 (categorias — API)

## Funcionalidades
- Grid de categorias agrupadas por tipo (Entradas / Saídas)
- Cada categoria: dot colorido + nome
- Botão "Nova Categoria" abre modal
- Editar / Excluir categoria

## Critérios de aceite
- [x] Grid lista todas as categorias agrupadas por tipoPadrao
- [x] Dot colorido usa a cor definida na categoria
- [x] Modal de criação: nome, tipo (entrada/saída), cor (color picker)
- [x] Criar categoria envia POST e atualiza grid
- [x] Deleção confirma antes de excluir
- [x] Visual consistente com protótipo Pencil

## Implementação
- `src/pages/Categorias.tsx` — grid 2 colunas (entradas / saídas), cada item com dot colorido
- Modal com toggle entrada/saída e color picker nativo (<input type="color">)
- Excluir com confirmação
