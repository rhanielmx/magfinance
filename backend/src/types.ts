import type { Usuario } from "@magfinance/shared"

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { id: string; email: string; nome: string }
    user: { id: string; email: string; nome: string }
  }
}
