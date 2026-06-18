# B6 — Parcelamentos + Parcelas

**Status:** concluída

## Dependências
- B1 (auth)

## Funcionalidades
- `GET /parcelamentos` — listar (com status agregado)
- `POST /parcelamentos` — criar (gera N parcelas)
- `PUT /parcelamentos/:id` — atualizar
- `DELETE /parcelamentos/:id` — remover (cancela parcelas pendentes)
- `GET /parcelamentos/:id/parcelas` — listar parcelas de um parcelamento
- `PATCH /parcelas/:id/pagar` — marcar parcela como paga (com valor opcional diferente)

## Critérios de aceite
- [x] Criar parcelamento gera automaticamente N parcelas com datas
- [x] Criar parcelamento aceita `parcelasPagas` para backfill (já pagas m de n)
- [x] Listar parcelamentos mostra total pago vs total restante
- [x] Pagar parcela com valor diferente (desconto antecipação / juros atraso)
- [x] Rotas protegidas por JWT

## Implementação

### Schema
- `parcelamentos` em `backend/src/db/schema/index.ts`
  - Adicionado `usuarioId` FK → `usuarios.id`

### Rotas (`backend/src/routes/parcelamentos.ts`)
- `GET /parcelamentos` — lista com agregados: parcelasPagas, totalPago, totalRestante
- `POST /parcelamentos` — aceita `parcelasPagas` no body (backfill), gera N parcelas com data de vencimento calculada (mês a mês), marca como paga as primeiras M parcelas
- `PUT /parcelamentos/:id` — atualização parcial
- `DELETE /parcelamentos/:id` — deleta parcelas vinculadas, depois o parcelamento
- `GET /parcelamentos/:id/parcelas` — lista parcelas ordenadas por número
- `PATCH /parcelas/:id/pagar` — marca como paga, registra data do dia, aceita `valorPago` opcional (para descontos/juros)
