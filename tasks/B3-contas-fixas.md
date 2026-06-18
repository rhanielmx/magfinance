# B3 — Contas Fixas CRUD

**Status:** concluída

## Dependências
- B1 (auth)
- B2 (categorias — FK)

## Funcionalidades
- `GET /contas-fixas` — listar (com filtro opcional `ativas`)
- `POST /contas-fixas` — criar
- `PUT /contas-fixas/:id` — atualizar
- `DELETE /contas-fixas/:id` — remover

## Critérios de aceite
- [x] Lista retorna contas fixas do mês atual
- [x] Filtro `?ativas=true` retorna só contas ativas
- [x] Criação valida payload (nome, valor, categoriaId, diaVencimento)
- [x] Rotas protegidas por JWT

## Implementação

### Schema
- `contas_fixas` em `backend/src/db/schema/index.ts`
  - Adicionado `usuarioId` FK → `usuarios.id`

### Rotas (`backend/src/routes/contas-fixas.ts`)
- `GET /contas-fixas` — filtra por usuário, suporta `?ativas=true`
- `POST /contas-fixas` — valida com `createContaFixaSchema`, insere com `usuarioId`
- `PUT /contas-fixas/:id` — valida com `createContaFixaSchema.partial()`, filtra por id + usuarioId
- `DELETE /contas-fixas/:id` — filtra por id + usuarioId, retorna 404/204
- Todas protegidas pelo hook `onRequest: authenticate`
