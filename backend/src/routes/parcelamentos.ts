import type { FastifyInstance } from "fastify"
import { db } from "../db/index.js"
import { parcelamentos, parcelas } from "../db/schema/index.js"
import { createParcelamentoSchema } from "@magfinance/shared"
import { eq, and, sql } from "drizzle-orm"
import { authenticate } from "../middleware/auth.js"

function gerarDataVencimento(dataInicio: string, mesOffset: number): string {
  const d = new Date(dataInicio)
  d.setMonth(d.getMonth() + mesOffset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`
}

export async function parcelamentosRoutes(app: FastifyInstance) {
  app.addHook("onRequest", authenticate)

  app.get("/parcelamentos", async (request) => {
    const userId = request.user.id

    const lista = await db.select().from(parcelamentos).where(eq(parcelamentos.usuarioId, userId))

    const resultado = []
    for (const p of lista) {
      const todasParcelas = await db.select().from(parcelas).where(eq(parcelas.parcelamentoId, p.id))
      const pagas = todasParcelas.filter((pa) => pa.status === "pago")
      const totalPago = pagas.reduce((acc, pa) => acc + Number(pa.valorPago ?? pa.valorOriginal), 0)

      resultado.push({
        ...p,
        parcelas: todasParcelas,
        parcelasPagas: pagas.length,
        totalPago,
        totalRestante: Number(p.valorTotal) - totalPago,
      })
    }

    return resultado
  })

  app.post("/parcelamentos", async (request, reply) => {
    const data = createParcelamentoSchema.parse(request.body)
    const userId = request.user.id

    const parcelasPagasInput = (request.body as { parcelasPagas?: number }).parcelasPagas ?? 0

    const [parcelamento] = await db.insert(parcelamentos).values({
      descricao: data.descricao,
      tipo: data.tipo,
      valorTotal: String(data.valorTotal),
      numeroParcelas: data.numeroParcelas,
      dataInicio: data.dataInicio,
      observacao: data.observacao,
      usuarioId: userId,
    }).returning()

    const valorParcela = data.valorTotal / data.numeroParcelas
    const rows = []

    for (let i = 0; i < data.numeroParcelas; i++) {
      const jaPaga = i < parcelasPagasInput
      rows.push({
        parcelamentoId: parcelamento.id,
        numero: i + 1,
        valorOriginal: String(valorParcela),
        dataVencimento: gerarDataVencimento(data.dataInicio, i),
        dataPagamento: jaPaga ? gerarDataVencimento(data.dataInicio, i) : null,
        valorPago: jaPaga ? String(valorParcela) : null,
        status: jaPaga ? "pago" as const : "pendente" as const,
      })
    }

    if (rows.length > 0) {
      await db.insert(parcelas).values(rows)
    }

    return reply.status(201).send(parcelamento)
  })

  app.put("/parcelamentos/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = createParcelamentoSchema.partial().parse(request.body)
    const userId = request.user.id

    const updateData: Record<string, unknown> = {}
    if (data.descricao !== undefined) updateData.descricao = data.descricao
    if (data.tipo !== undefined) updateData.tipo = data.tipo
    if (data.valorTotal !== undefined) updateData.valorTotal = String(data.valorTotal)
    if (data.numeroParcelas !== undefined) updateData.numeroParcelas = data.numeroParcelas
    if (data.dataInicio !== undefined) updateData.dataInicio = data.dataInicio
    if (data.observacao !== undefined) updateData.observacao = data.observacao

    const [parcelamento] = await db.update(parcelamentos)
      .set(updateData)
      .where(and(eq(parcelamentos.id, id), eq(parcelamentos.usuarioId, userId)))
      .returning()

    if (!parcelamento) {
      return reply.status(404).send({ error: "Parcelamento não encontrado." })
    }

    return parcelamento
  })

  app.delete("/parcelamentos/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const userId = request.user.id

    const [parcelamento] = await db.select().from(parcelamentos).where(
      and(eq(parcelamentos.id, id), eq(parcelamentos.usuarioId, userId))
    ).limit(1)

    if (!parcelamento) {
      return reply.status(404).send({ error: "Parcelamento não encontrado." })
    }

    await db.delete(parcelas).where(eq(parcelas.parcelamentoId, id))
    await db.delete(parcelamentos).where(and(eq(parcelamentos.id, id), eq(parcelamentos.usuarioId, userId)))

    return reply.status(204).send()
  })

  app.get("/parcelamentos/:id/parcelas", async (request, reply) => {
    const { id } = request.params as { id: string }
    const userId = request.user.id

    const [p] = await db.select().from(parcelamentos).where(
      and(eq(parcelamentos.id, id), eq(parcelamentos.usuarioId, userId))
    ).limit(1)

    if (!p) {
      return reply.status(404).send({ error: "Parcelamento não encontrado." })
    }

    return db.select().from(parcelas).where(eq(parcelas.parcelamentoId, id)).orderBy(sql`${parcelas.numero} asc`)
  })

  app.patch("/parcelas/:id/pagar", async (request, reply) => {
    const { id } = request.params as { id: string }
    const { valorPago } = request.body as { valorPago?: number }

    const userId = request.user.id

    const [parcela] = await db.select({
      parcela: parcelas,
      parcelamentoUsuarioId: parcelamentos.usuarioId,
    }).from(parcelas)
      .innerJoin(parcelamentos, eq(parcelas.parcelamentoId, parcelamentos.id))
      .where(and(eq(parcelas.id, id), eq(parcelamentos.usuarioId, userId)))
      .limit(1)

    if (!parcela) {
      return reply.status(404).send({ error: "Parcela não encontrada." })
    }

    const hoje = new Date()
    const dataPagamento = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`

    const [atualizada] = await db.update(parcelas)
      .set({
        status: "pago",
        dataPagamento,
        valorPago: valorPago ? String(valorPago) : undefined,
      })
      .where(eq(parcelas.id, id))
      .returning()

    return atualizada
  })
}
