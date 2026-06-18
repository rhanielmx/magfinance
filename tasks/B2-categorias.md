# B2 — Categorias CRUD

**Status:** concluída

## Dependências
- B1 (auth — rotas protegidas)

## Funcionalidades
- `GET /categorias` — listar todas
- `POST /categorias` — criar
- `PUT /categorias/:id` — atualizar
- `DELETE /categorias/:id` — remover

## Critérios de aceite
- [x] Lista retorna todas as categorias do usuário
- [x] Criação valida payload com Zod (nome, tipoPadrao, cor, icone)
- [x] Atualização parcial permitida
- [x] Deleção retorna 204
- [x] Rotas protegidas por JWT

## Implementação

### Schema
- `categorias` em `backend/src/db/schema/index.ts`
  - Adicionado `usuarioId` FK → `usuarios.id` (necessário para filtrar por usuário)

### Rotas (`backend/src/routes/categorias.ts`)
- `GET /categorias` — filtra por `request.user.id`
- `POST /categorias` — valida com `createCategoriaSchema`, insere com `usuarioId`
- `PUT /categorias/:id` — valida com `createCategoriaSchema.partial()` (atualização parcial), filtra por id + usuarioId
- `DELETE /categorias/:id` — filtra por id + usuarioId, retorna 404 se não encontrada, 204 se sucesso
- Todas protegidas pelo hook `onRequest: authenticate`
