import type { FastifyInstance } from "fastify"
import bcrypt from "bcrypt"
import { db } from "../db/index.js"
import { usuarios, categorias } from "../db/schema/index.js"
import { registerSchema, loginSchema } from "@magfinance/shared"
import { eq } from "drizzle-orm"

const categoriasPadrao = [
  { nome: "Salário", tipoPadrao: "entrada" as const, cor: "#4CAF50", icone: "salario" },
  { nome: "Freelance", tipoPadrao: "entrada" as const, cor: "#2196F3", icone: "freela" },
  { nome: "Investimentos", tipoPadrao: "entrada" as const, cor: "#9C27B0", icone: "invest" },
  { nome: "Outras Receitas", tipoPadrao: "entrada" as const, cor: "#00BCD4", icone: "outros" },
  { nome: "Alimentação", tipoPadrao: "saida" as const, cor: "#FF5722", icone: "comida" },
  { nome: "Transporte", tipoPadrao: "saida" as const, cor: "#FF9800", icone: "transp" },
  { nome: "Moradia", tipoPadrao: "saida" as const, cor: "#795548", icone: "casa" },
  { nome: "Saúde", tipoPadrao: "saida" as const, cor: "#F44336", icone: "saude" },
  { nome: "Educação", tipoPadrao: "saida" as const, cor: "#3F51B5", icone: "educa" },
  { nome: "Lazer", tipoPadrao: "saida" as const, cor: "#E91E63", icone: "lazer" },
  { nome: "Assinaturas", tipoPadrao: "saida" as const, cor: "#607D8B", icone: "assin" },
  { nome: "Vestuário", tipoPadrao: "saida" as const, cor: "#9E9E9E", icone: "vest" },
  { nome: "Outras Despesas", tipoPadrao: "saida" as const, cor: "#616161", icone: "outros" },
]

export async function authRoutes(app: FastifyInstance) {
  app.post("/auth/register", {
    config: { rateLimit: { max: 10, timeWindow: "1 minute" } },
  }, async (request, reply) => {
    const data = registerSchema.parse(request.body)

    const existente = await db.select().from(usuarios).where(eq(usuarios.email, data.email)).limit(1)
    if (existente.length > 0) {
      return reply.status(409).send({ error: "Este email já está cadastrado." })
    }

    const senhaHash = await bcrypt.hash(data.senha, 12)

    const [usuario] = await db.insert(usuarios).values({
      nome: data.nome,
      email: data.email,
      senha: senhaHash,
    }).returning({ id: usuarios.id, nome: usuarios.nome, email: usuarios.email })

    await db.insert(categorias).values(
      categoriasPadrao.map((cat) => ({ ...cat, usuarioId: usuario.id }))
    )

    const token = app.jwt.sign({ id: usuario.id, email: usuario.email, nome: usuario.nome })

    return reply.status(201).send({ usuario, token })
  })

  app.post("/auth/login", {
    config: { rateLimit: { max: 5, timeWindow: "1 minute" } },
  }, async (request, reply) => {
    const data = loginSchema.parse(request.body)

    const [usuario] = await db.select().from(usuarios).where(eq(usuarios.email, data.email)).limit(1)
    if (!usuario) {
      return reply.status(401).send({ error: "Email ou senha inválidos." })
    }

    const senhaValida = await bcrypt.compare(data.senha, usuario.senha)
    if (!senhaValida) {
      return reply.status(401).send({ error: "Email ou senha inválidos." })
    }

    const token = app.jwt.sign({ id: usuario.id, email: usuario.email, nome: usuario.nome })

    return reply.status(200).send({
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
      token,
    })
  })
}
