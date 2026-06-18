# F4 — Contas Fixas

**Status:** concluída

## Dependências
- F1 (layout base)
- B3 (contas fixas — API)

## Funcionalidades
- Tabela com colunas: Nome, Categoria, Valor, Vencimento, Status
- Botão "Nova Conta Fixa" abre modal com formulário
- Editar conta fixa (clique na linha)
- Ativar/desativar conta fixa (toggle)

## Critérios de aceite
- [x] Tabela lista todas as contas fixas da API
- [x] Modal de criação com campos: nome, valor, categoria (select), dia vencimento
- [x] Select de categorias populado da API
- [x] Criar conta fixa envia POST e atualiza lista
- [x] Ativar/desativar envia PUT e atualiza visual
- [x] Visual consistente com protótipo Pencil

## Implementação
- `src/pages/ContasFixas.tsx` — tabela com grid CSS, modal de criação/edição
- Grid de colunas: 260px, 180px, 120px, 120px, 1fr (mesmo do protótipo)
- Toggle de ativa/inativa com chip estilizado
