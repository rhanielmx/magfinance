# B1 — Auth (register + login + JWT)

**Status:** concluída

## Dependências
- Nenhuma

## Funcionalidades
- `POST /auth/register` — criar usuário com email + senha (hash com bcrypt)
- `POST /auth/login` — validar credenciais, retornar JWT
- Middleware `authenticate` que valida JWT e anexa `req.user`

## Critérios de aceite
- [x] Registro retorna 201 e JWT
- [x] Login com credenciais válidas retorna 200 e JWT
- [x] Login com credenciais inválidas retorna 401
- [x] Rota protegida com `authenticate` retorna 401 sem token
- [x] Rota protegida retorna 200 com token válido
- [x] Senha armazenada como hash (bcrypt)

## Implementação

### Schema
- Tabela `usuarios` em `backend/src/db/schema/index.ts:25`
  - `id` (uuid, PK), `nome` (varchar 80), `email` (varchar 255, unique), `senha` (varchar 255), `criadoEm` (timestamp)

### Tipos compartilhados
- `Usuario` em `shared/src/types/index.ts`
- `registerSchema` e `loginSchema` em `shared/src/schemas/index.ts`

### Rotas (`backend/src/routes/auth.ts`)
- `POST /auth/register` — valida com `registerSchema`, verifica duplicata (409), hash bcrypt cost 12, insere, retorna 201 + JWT
- `POST /auth/login` — valida com `loginSchema`, busca por email, compara hash, retorna 200 + JWT ou 401
- Rate limit específico: 10/min registro, 5/min login

### Segurança
- `@fastify/jwt` com expiração de 7 dias
- `authenticate` middleware em `backend/src/middleware/auth.ts`
- Tipos do JWT declarados em `backend/src/types.ts`
