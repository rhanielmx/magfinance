# B4 — Meses (iniciar mês + dashboard mensal)

**Status:** concluída

## Dependências
- B1 (auth)
- B3 (contas fixas — para gerar orçamento inicial)

## Funcionalidades
- `GET /meses` — listar meses
- `POST /meses` — iniciar mês (copia contas fixas ativas como orçamento)
- `GET /meses/:id` — dashboard do mês (saldo, gasto por categoria, parcelas a vencer)

## Critérios de aceite
- [x] Criar mês copia automaticamente contas fixas ativas
- [x] GET /meses/:id retorna saldo inicial, gasto total, gasto por categoria
- [x] GET /meses/:id retorna parcelas que vencem no mês
- [x] Rotas protegidas por JWT

## Implementação

### Schema
- `meses` em `backend/src/db/schema/index.ts`
  - Adicionado `orcado` (decimal) — calculado da soma das contas fixas ativas
  - Adicionado `usuarioId` FK → `usuarios.id`
- Tipo `DashboardMes` adicionado em `shared/src/types/index.ts`

### Rotas (`backend/src/routes/meses.ts`)
- `GET /meses` — lista meses do usuário ordenado por ano/mês desc
- `POST /meses` — valida payload (ano, mes, saldoInicial), verifica duplicata (409), calcula orcado das contas fixas ativas, cria mês
- `GET /meses/:id` — retorna dashboard: saldoAtual, receitaTotal, gastoTotal, gastoPorCategoria (agrupado), parcelasAVencer (join com parcelamentos + parcelas no período)
