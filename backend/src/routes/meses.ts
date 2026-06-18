import type { FastifyInstance } from "fastify"
import { db } from "../db/index.js"
import { meses, contasFixas, transacoes, parcelas, parcelamentos, categorias } from "../db/schema/index.js"
import { createMesSchema, updateMesSchema } from "@magfinance/shared"
import { eq, and, sql, gte, lte } from "drizzle-orm"
import { authenticate } from "../middleware/auth.js"

function primeiroDia(ano: number, mes: number) {
  return `${ano}-${String(mes).padStart(2, "0")}-01`
}

function ultimoDia(ano: number, mes: number) {
  const data = new Date(ano, mes, 0)
  return `${ano}-${String(mes).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}`
}

export async function mesesRoutes(app: FastifyInstance) {
  app.addHook("onRequest", authenticate)

  app.get("/meses", async (request) => {
    const userId = request.user.id
    return db.select().from(meses).where(eq(meses.usuarioId, userId)).orderBy(sql`${meses.ano} desc, ${meses.mes} desc`)
  })

  app.post("/meses", async (request, reply) => {
    const data = createMesSchema.parse(request.body)
    const userId = request.user.id

    const [existente] = await db.select().from(meses).where(
      and(eq(meses.ano, data.ano), eq(meses.mes, data.mes), eq(meses.usuarioId, userId))
    ).limit(1)

    if (existente) {
      return reply.status(409).send({ error: "Este mês já foi cadastrado." })
    }

    const [mes] = await db.insert(meses).values({
      ano: data.ano,
      mes: data.mes,
      saldoInicial: String(data.saldoInicial),
      saldoFinal: String(data.saldoInicial),
      orcado: String(data.orcado),
      usuarioId: userId,
    }).returning()

    return reply.status(201).send(mes)
  })

  app.put("/meses/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = updateMesSchema.parse(request.body)
    const userId = request.user.id

    const [mes] = await db.update(meses)
      .set({ orcado: String(data.orcado) })
      .where(and(eq(meses.id, id), eq(meses.usuarioId, userId)))
      .returning()

    if (!mes) {
      return reply.status(404).send({ error: "Mês não encontrado." })
    }

    return mes
  })

  app.get("/meses/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const userId = request.user.id

    const [mes] = await db.select().from(meses).where(
      and(eq(meses.id, id), eq(meses.usuarioId, userId))
    ).limit(1)

    if (!mes) {
      return reply.status(404).send({ error: "Mês não encontrado." })
    }

    const inicio = primeiroDia(Number(mes.ano), Number(mes.mes))
    const fim = ultimoDia(Number(mes.ano), Number(mes.mes))

    const txnData = await db.select().from(transacoes).where(
      and(eq(transacoes.mesId, id), eq(transacoes.usuarioId, userId))
    )

    let receitaTotal = 0
    let gastoTotal = 0
    const gastoMap = new Map<string, { total: number }>()

    for (const t of txnData) {
      const valor = Number(t.valor)
      if (t.tipo === "entrada") {
        receitaTotal += valor
      } else {
        gastoTotal += valor
        const existente = gastoMap.get(t.categoriaId)
        if (existente) {
          existente.total += valor
        } else {
          gastoMap.set(t.categoriaId, { total: valor })
        }
      }
    }

    const todasCategorias = await db.select().from(categorias).where(eq(categorias.usuarioId, userId))
    const catMap = new Map(todasCategorias.map((c) => [c.id, c.nome]))

    const gastoPorCategoria = Array.from(gastoMap.entries()).map(([categoriaId, { total }]) => ({
      categoriaId,
      categoriaNome: catMap.get(categoriaId) ?? "Desconhecida",
      total,
    }))

    const parcelasAVencer = await db.select({
      id: parcelas.id,
      numero: parcelas.numero,
      valorOriginal: parcelas.valorOriginal,
      dataVencimento: parcelas.dataVencimento,
      status: parcelas.status,
      parcelamentoId: parcelas.parcelamentoId,
      descricao: parcelamentos.descricao,
    }).from(parcelas)
      .innerJoin(parcelamentos, eq(parcelas.parcelamentoId, parcelamentos.id))
      .where(
        and(
          eq(parcelamentos.usuarioId, userId),
          gte(parcelas.dataVencimento, inicio),
          lte(parcelas.dataVencimento, fim),
        )
      )

    const saldoAtual = Number(mes.saldoInicial) + receitaTotal - gastoTotal

    return {
      mes,
      saldoAtual,
      receitaTotal,
      gastoTotal,
      gastoPorCategoria,
      parcelasAVencer,
    }
  })
}
