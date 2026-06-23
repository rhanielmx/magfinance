# magfinance

Aplicativo de finanças pessoais para controle de gastos domésticos.

## Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Fastify + TypeScript + Drizzle ORM
- **Banco**: PostgreSQL (Neon)
- **Autenticação**: JWT + bcrypt
- **Validação**: Zod (compartilhado entre front e back)

## Estrutura

```
magfinance/
├── shared/        # Schemas e tipos compartilhados (Zod)
├── backend/       # API Fastify
│   └── src/
│       ├── db/        # Schema Drizzle
│       ├── routes/    # Rotas da API
│       ├── middleware/ # Autenticação JWT
│       └── lib/       # Utilitários (env)
├── frontend/      # React + Vite
│   └── src/
│       ├── pages/     # 7 páginas
│       ├── components/ # Sidebar, Header, Layout
│       └── lib/       # API client, auth, env
└── designs/       # Protótipos Pencil
```

## Funcionalidades

- Dashboard com saldo, gastos e receitas do mês
- Contas fixas (despesas recorrentes)
- Transações (entradas e saídas)
- Parcelamentos com controle de parcelas
- Planejamento mensal com orçamento definido pelo usuário
- Categorias personalizáveis por tipo

## Desenvolvimento

```bash
# Instalar dependências
npm install

# Iniciar frontend + backend simultaneamente
npm run dev

# Compilar shared + backend + frontend
npm run build
```

## Segurança

- **Helmet** — cabeçalhos HTTP de segurança (X-Frame-Options DENY, XSS Protection, etc.)
- **CORS restrito** — apenas origens definidas em `CORS_ORIGIN`
- **Rate limiting** — 100 req/min global, 5/min no login, 10/min no registro
- **Bcrypt** — senhas hash com 12 rounds
- **JWT** — tokens com expiração de 7 dias
- **Body limit** — 1 MB no Fastify
- **Zod validation** — validação de entrada em todas as rotas
- **Environment validation** — variáveis de ambiente validadas com Zod na inicialização
- **Drizzle ORM** — queries parametrizadas (previne SQL injection)
- **Autenticação obrigatória** — middleware JWT em todas as rotas, exceto `/auth/*` e `/health`

## Deploy

- **Frontend**: Vercel (`frontend/`)
- **Backend**: Render (Web Service, diretório `backend/`)
