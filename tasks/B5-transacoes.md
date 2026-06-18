# B5 — Transações CRUD

**Status:** concluída

## Dependências
- B1 (auth)
- B2 (categorias — FK)
- B4 (meses — FK)

## Funcionalidades
- `GET /transacoes` — listar (filtro por mês, categoria, tipo)
- `POST /transacoes` — criar (atualiza saldo do mês)
- `PUT /transacoes/:id` — atualizar
- `DELETE /transacoes/:id` — remover

## Critérios de aceite
- [x] Lista aceita filtro `?mesId=`, `?categoriaId=`, `?tipo=`
- [x] Criar transação atualiza `saldoFinal` do mês
- [x] Validação com Zod (descricao, valor, tipo, categoriaId, data, mesId)
- [x] Rotas protegidas por JWT

## Implementação

### Schema
- `transacoes` em `backend/src/db/schema/index.ts`
  - Adicionado `usuarioId` FK → `usuarios.id`

### Rotas (`backend/src/routes/transacoes.ts`)
- `GET /transacoes` — filtros combináveis (mesId, categoriaId, tipo), ordenado por data desc, limit 100
- `POST /transacoes` — cria transação, atualiza `saldoFinal` do mês (+entrada, -saida)
- `PUT /transacoes/:id` — reverte saldo do valor antigo, aplica saldo do novo valor, suporta parcial
- `DELETE /transacoes/:id` — reverte saldo do mês, deleta
