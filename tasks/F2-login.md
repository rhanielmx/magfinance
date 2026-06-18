# F2 — Tela de Login

**Status:** concluída

## Dependências
- B1 (auth — API)

## Funcionalidades
- Formulário de login (email + senha)
- Formulário de registro (email + senha + confirmar senha)
- Redirecionamento para dashboard após autenticação
- Proteção de rotas (redirect pra login se não autenticado)
- Persistência do token (localStorage)

## Critérios de aceite
- [x] Login envia requisição para `POST /auth/login`
- [x] Registro envia requisição para `POST /auth/register`
- [x] Erro de credenciais inválidas exibe mensagem amigável
- [x] Token salvo no localStorage e reutilizado ao recarregar
- [x] Rotas protegidas redirecionam para /login
- [x] Botão de logout limpa token e redireciona

## Implementação
- `src/pages/Login.tsx` — formulário único com toggle login/register
- AuthContext gerencia estado global de autenticação
- api.ts intercepta 401 e faz redirect automático
