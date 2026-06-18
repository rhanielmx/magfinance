import type { ZodError } from "zod"
import { env } from "./lib/env.js"
import Fastify from "fastify"
import cors from "@fastify/cors"
import jwt from "@fastify/jwt"
import helmet from "@fastify/helmet"
import rateLimit from "@fastify/rate-limit"
import "./types.js"
import { authRoutes } from "./routes/auth.js"
import { categoriasRoutes } from "./routes/categorias.js"
import { contasFixasRoutes } from "./routes/contas-fixas.js"
import { mesesRoutes } from "./routes/meses.js"
import { transacoesRoutes } from "./routes/transacoes.js"
import { parcelamentosRoutes } from "./routes/parcelamentos.js"

const app = Fastify({
  logger: true,
  bodyLimit: 1048576,
})

await app.register(helmet, {
  contentSecurityPolicy: false,
})

await app.register(cors, {
  origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
  credentials: true,
})

await app.register(jwt, {
  secret: env.JWT_SECRET,
  sign: { expiresIn: "7d" },
})

await app.register(rateLimit, {
  max: 100,
  timeWindow: "1 minute",
})

app.setErrorHandler((error: Error & { statusCode?: number }, _request, reply) => {
  if (error.statusCode === 429) {
    return reply.status(429).send({ error: "Muitas requisições. Tente novamente em instantes." })
  }
  if (error.name === "ZodError") {
    const zodError = error as ZodError
    return reply.status(400).send({ error: "Dados inválidos.", details: zodError.issues })
  }
  reply.send(error)
})

app.get("/health", async () => ({ status: "ok" }))

await app.register(authRoutes)
await app.register(categoriasRoutes)
await app.register(contasFixasRoutes)
await app.register(mesesRoutes)
await app.register(transacoesRoutes)
await app.register(parcelamentosRoutes)

const start = async () => {
  try {
    await app.listen({ port: Number(process.env.PORT ?? 3001), host: "0.0.0.0" })
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
