import type { FastifyInstance } from "fastify"
import { db } from "../db/index.js"
import { categorias } from "../db/schema/index.js"
import { createCategoriaSchema } from "@magfinance/shared"
import { eq, and } from "drizzle-orm"
import { authenticate } from "../middleware/auth.js"

export async function categoriasRoutes(app: FastifyInstance) {
  app.addHook("onRequest", authenticate)

  app.get("/categorias", async (request) => {
    const userId = request.user.id
    return db.select().from(categorias).where(eq(categorias.usuarioId, userId))
  })

  app.post("/categorias", async (request, reply) => {
    const data = createCategoriaSchema.parse(request.body)
    const userId = request.user.id
    const [categoria] = await db.insert(categorias).values({
      ...data,
      usuarioId: userId,
    }).returning()
    return reply.status(201).send(categoria)
  })

  app.put("/categorias/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = createCategoriaSchema.partial().parse(request.body)
    const userId = request.user.id
    const [categoria] = await db.update(categorias)
      .set(data)
      .where(and(eq(categorias.id, id), eq(categorias.usuarioId, userId)))
      .returning()
    if (!categoria) {
      return reply.status(404).send({ error: "Categoria não encontrada." })
    }
    return categoria
  })

  app.delete("/categorias/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const userId = request.user.id
    const [categoria] = await db.delete(categorias)
      .where(and(eq(categorias.id, id), eq(categorias.usuarioId, userId)))
      .returning()
    if (!categoria) {
      return reply.status(404).send({ error: "Categoria não encontrada." })
    }
    return reply.status(204).send()
  })
}
