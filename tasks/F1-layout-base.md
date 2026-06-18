# F1 — Layout base (sidebar, header, roteamento)

**Status:** concluída

## Dependências
- Nenhuma

## Funcionalidades
- Sidebar com navegação (Dashboard, Contas Fixas, Transações, Parcelamentos, Planejamento, Categorias)
- Header com título da página atual e data
- Roteamento com react-router-dom para todas as 6 páginas
- Tailwind config com tema Warm Linen

## Critérios de aceite
- [x] Sidebar com 6 links de navegação funcionais
- [x] Header mostra título correspondente à rota atual
- [x] Rotas: `/`, `/contas-fixas`, `/transacoes`, `/parcelamentos`, `/planejamento`, `/categorias`
- [x] Tema visual consistente com o protótipo (creme, terracota, Playfair Display)
- [x] Páginas placeholder renderizam sem erro

## Implementação

### Componentes
- `src/components/Sidebar.tsx` — NavLink com estilo ativo, avatar do usuário, botão sair
- `src/components/Header.tsx` — título + data atual
- `src/components/Layout.tsx` — Outlet do router + sidebar + header

### Infraestrutura
- `src/lib/api.ts` — fetch wrapper com JWT, 401 → redirect, erro tratado
- `src/lib/auth.tsx` — AuthContext + Provider com login/register/logout, persistência localStorage

### Roteamento (`src/App.tsx`)
- `ProtectedRoute` para layout autenticado (redirect para /login)
- `PublicRoute` para login (redirect para / se já logado)
- 6 rotas protegidas dentro do Layout
