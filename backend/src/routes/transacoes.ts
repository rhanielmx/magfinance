import type { FastifyInstance } from "fastify"
import { db } from "../db/index.js"
import { transacoes, meses } from "../db/schema/index.js"
import { createTransacaoSchema } from "@magfinance/shared"
import { eq, and, sql } from "drizzle-orm"
import { authenticate } from "../middleware/auth.js"

export async function transacoesRoutes(app: FastifyInstance) {
  app.addHook("onRequest", authenticate)

  app.get("/transacoes", async (request) => {
    const userId = request.user.id
    const query = request.query as { mesId?: string; categoriaId?: string; tipo?: string; limit?: string }

    const conditions = [eq(transacoes.usuarioId, userId)]

    if (query.mesId) conditions.push(eq(transacoes.mesId, query.mesId))
    if (query.categoriaId) conditions.push(eq(transacoes.categoriaId, query.categoriaId))
    if (query.tipo === "entrada" || query.tipo === "saida") conditions.push(eq(transacoes.tipo, query.tipo))

    const limit = query.limit ? Math.min(Number(query.limit), 100) : 100

    return db.select().from(transacoes)
      .where(and(...conditions))
      .orderBy(sql`${transacoes.data} desc`)
      .limit(limit)
  })

  app.post("/transacoes", async (request, reply) => {
    const data = createTransacaoSchema.parse(request.body)
    const userId = request.user.id

    const [transacao] = await db.insert(transacoes).values({
      descricao: data.descricao,
      valor: String(data.valor),
      tipo: data.tipo,
      categoriaId: data.categoriaId,
      data: data.data,
      mesId: data.mesId,
      contaFixaId: data.contaFixaId,
      usuarioId: userId,
    }).returning()

    const valor = Number(data.valor)
    const sinal = data.tipo === "entrada" ? valor : -valor

    await db.update(meses)
      .set({ saldoFinal: sql`${meses.saldoFinal} + ${String(sinal)}` })
      .where(and(eq(meses.id, data.mesId), eq(meses.usuarioId, userId)))

    return reply.status(201).send(transacao)
  })

  app.put("/transacoes/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = createTransacaoSchema.partial().parse(request.body)
    const userId = request.user.id

    const [antiga] = await db.select().from(transacoes).where(
      and(eq(transacoes.id, id), eq(transacoes.usuarioId, userId))
    ).limit(1)

    if (!antiga) {
      return reply.status(404).send({ error: "Transação não encontrada." })
    }

    const updateData: Record<string, unknown> = {}
    if (data.descricao !== undefined) updateData.descricao = data.descricao
    if (data.valor !== undefined) updateData.valor = String(data.valor)
    if (data.tipo !== undefined) updateData.tipo = data.tipo
    if (data.categoriaId !== undefined) updateData.categoriaId = data.categoriaId
    if (data.data !== undefined) updateData.data = data.data
    if (data.mesId !== undefined) updateData.mesId = data.mesId
    if (data.contaFixaId !== undefined) updateData.contaFixaId = data.contaFixaId

    const [transacao] = await db.update(transacoes)
      .set(updateData)
      .where(and(eq(transacoes.id, id), eq(transacoes.usuarioId, userId)))
      .returning()

    const mesId = data.mesId ?? antiga.mesId

    const sinalAntigo = antiga.tipo === "entrada" ? -Number(antiga.valor) : Number(antiga.valor)

    await db.update(meses)
      .set({ saldoFinal: sql`${meses.saldoFinal} + ${String(sinalAntigo)}` })
      .where(and(eq(meses.id, antiga.mesId), eq(meses.usuarioId, userId)))

    if (data.valor && data.tipo) {
      const sinalNovo = data.tipo === "entrada" ? Number(data.valor) : -Number(data.valor)
      await db.update(meses)
        .set({ saldoFinal: sql`${meses.saldoFinal} + ${String(sinalNovo)}` })
        .where(and(eq(meses.id, mesId), eq(meses.usuarioId, userId)))
    } else if (data.valor) {
      const sinalNovo = antiga.tipo === "entrada" ? Number(data.valor) : -Number(data.valor)
      await db.update(meses)
        .set({ saldoFinal: sql`${meses.saldoFinal} + ${String(sinalNovo)}` })
        .where(and(eq(meses.id, mesId), eq(meses.usuarioId, userId)))
    }

    return transacao
  })

  app.delete("/transacoes/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const userId = request.user.id

    const [antiga] = await db.select().from(transacoes).where(
      and(eq(transacoes.id, id), eq(transacoes.usuarioId, userId))
    ).limit(1)

    if (!antiga) {
      return reply.status(404).send({ error: "Transação não encontrada." })
    }

    await db.delete(transacoes).where(
      and(eq(transacoes.id, id), eq(transacoes.usuarioId, userId))
    )

    const sinal = antiga.tipo === "entrada" ? -Number(antiga.valor) : Number(antiga.valor)

    await db.update(meses)
      .set({ saldoFinal: sql`${meses.saldoFinal} + ${String(sinal)}` })
      .where(and(eq(meses.id, antiga.mesId), eq(meses.usuarioId, userId)))

    return reply.status(204).send()
  })
}
