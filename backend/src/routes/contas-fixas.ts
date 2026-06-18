import type { FastifyInstance } from "fastify"
import { db } from "../db/index.js"
import { contasFixas } from "../db/schema/index.js"
import { createContaFixaSchema } from "@magfinance/shared"
import { eq, and } from "drizzle-orm"
import { authenticate } from "../middleware/auth.js"

export async function contasFixasRoutes(app: FastifyInstance) {
  app.addHook("onRequest", authenticate)

  app.get("/contas-fixas", async (request) => {
    const userId = request.user.id
    const { ativas } = request.query as { ativas?: string }

    const conditions = [eq(contasFixas.usuarioId, userId)]

    if (ativas === "true") {
      conditions.push(eq(contasFixas.ativa, true))
    }

    return db.select().from(contasFixas).where(and(...conditions))
  })

  app.post("/contas-fixas", async (request, reply) => {
    const data = createContaFixaSchema.parse(request.body)
    const userId = request.user.id

    const [conta] = await db.insert(contasFixas).values({
      nome: data.nome,
      valor: String(data.valor),
      categoriaId: data.categoriaId,
      diaVencimento: data.diaVencimento,
      ativa: data.ativa,
      usuarioId: userId,
    }).returning()

    return reply.status(201).send(conta)
  })

  app.put("/contas-fixas/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = createContaFixaSchema.partial().parse(request.body)
    const userId = request.user.id

    const updateData: Record<string, unknown> = {}
    if (data.nome !== undefined) updateData.nome = data.nome
    if (data.valor !== undefined) updateData.valor = String(data.valor)
    if (data.categoriaId !== undefined) updateData.categoriaId = data.categoriaId
    if (data.diaVencimento !== undefined) updateData.diaVencimento = data.diaVencimento
    if (data.ativa !== undefined) updateData.ativa = data.ativa

    const [conta] = await db.update(contasFixas)
      .set(updateData)
      .where(and(eq(contasFixas.id, id), eq(contasFixas.usuarioId, userId)))
      .returning()

    if (!conta) {
      return reply.status(404).send({ error: "Conta fixa não encontrada." })
    }

    return conta
  })

  app.delete("/contas-fixas/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const userId = request.user.id

    const [conta] = await db.delete(contasFixas)
      .where(and(eq(contasFixas.id, id), eq(contasFixas.usuarioId, userId)))
      .returning()

    if (!conta) {
      return reply.status(404).send({ error: "Conta fixa não encontrada." })
    }

    return reply.status(204).send()
  })
}
