import "dotenv/config"
import bcrypt from "bcrypt"
import postgres from "postgres"
import { drizzle } from "drizzle-orm/postgres-js"
import * as schema from "./src/db/schema/index.js"
import { eq, sql } from "drizzle-orm"

const queryClient = postgres(process.env.DATABASE_URL ?? "")
const db = drizzle(queryClient, { schema })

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

const EMAIL = "rhani@email.com"

async function main() {
  console.log("Limpando dados existentes...")

  const [usuarioExistente] = await db.select().from(schema.usuarios).where(eq(schema.usuarios.email, EMAIL)).limit(1)

  if (usuarioExistente) {
    const uid = usuarioExistente.id
    await db.delete(schema.parcelas).where(
      sql`parcelamento_id IN (SELECT id FROM ${schema.parcelamentos} WHERE usuario_id = ${uid})`
    )
    await db.delete(schema.parcelamentos).where(eq(schema.parcelamentos.usuarioId, uid))
    await db.delete(schema.transacoes).where(eq(schema.transacoes.usuarioId, uid))
    await db.delete(schema.contasFixas).where(eq(schema.contasFixas.usuarioId, uid))
    await db.delete(schema.meses).where(eq(schema.meses.usuarioId, uid))
    await db.delete(schema.categorias).where(eq(schema.categorias.usuarioId, uid))
    await db.delete(schema.usuarios).where(eq(schema.usuarios.id, uid))
    console.log("  Dados antigos removidos.")
  }

  console.log("Criando usuário...")
  const senhaHash = await bcrypt.hash("123456", 12)
  const [usuario] = await db.insert(schema.usuarios).values({
    nome: "Rhani",
    email: EMAIL,
    senha: senhaHash,
  }).returning()

  const uid = usuario.id
  console.log(`  Usuário criado: ${usuario.nome} (${usuario.email})`)

  console.log("Criando categorias...")
  const cats = await db.insert(schema.categorias).values(
    categoriasPadrao.map((cat) => ({ ...cat, usuarioId: uid }))
  ).returning()

  const catMap = Object.fromEntries(cats.map((c) => [c.nome, c]))
  console.log(`  ${cats.length} categorias criadas.`)

  const d = (ano: number, mes: number, dia: number) =>
    `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`

  function gerarDataVencimento(dataInicio: string, mesOffset: number) {
    const d = new Date(dataInicio)
    d.setMonth(d.getMonth() + mesOffset)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`
  }

  const mesesData = [
    { ano: 2026, mes: 1, saldoInicial: 0, orcado: 5000 },
    { ano: 2026, mes: 2, saldoInicial: 2765.10, orcado: 5000 },
    { ano: 2026, mes: 3, saldoInicial: 5945.40, orcado: 5500 },
    { ano: 2026, mes: 4, saldoInicial: 8266.30, orcado: 5500 },
    { ano: 2026, mes: 5, saldoInicial: 11337.40, orcado: 5500 },
    { ano: 2026, mes: 6, saldoInicial: 14726.90, orcado: 5500 },
  ]

  console.log("Criando meses...")
  const mesesRec = []
  for (const m of mesesData) {
    const [rec] = await db.insert(schema.meses).values({
      ano: m.ano,
      mes: m.mes,
      saldoInicial: String(m.saldoInicial),
      saldoFinal: String(m.saldoInicial),
      orcado: String(m.orcado),
      usuarioId: uid,
    }).returning()
    mesesRec.push(rec)
  }

  const mesPorNum = Object.fromEntries(mesesRec.map((m) => [`${m.ano}-${m.mes}`, m]))

  interface TransacaoInput {
    descricao: string
    valor: number
    tipo: "entrada" | "saida"
    categoriaNome: string
    data: string
    mesIdx: number
  }

  const transacoesInput: TransacaoInput[] = [
    // Janeiro
    { descricao: "Salário", valor: 4500, tipo: "entrada", categoriaNome: "Salário", data: d(2026, 1, 5), mesIdx: 0 },
    { descricao: "Freela - Identidade Visual", valor: 800, tipo: "entrada", categoriaNome: "Freelance", data: d(2026, 1, 15), mesIdx: 0 },
    { descricao: "Aluguel", valor: 1200, tipo: "saida", categoriaNome: "Moradia", data: d(2026, 1, 5), mesIdx: 0 },
    { descricao: "Internet", valor: 119.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 1, 10), mesIdx: 0 },
    { descricao: "Streaming", valor: 55.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 1, 8), mesIdx: 0 },
    { descricao: "Plano de Saúde", valor: 249.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 1, 15), mesIdx: 0 },
    { descricao: "Academia", valor: 89.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 1, 20), mesIdx: 0 },
    { descricao: "Supermercado", valor: 423.50, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 1, 12), mesIdx: 0 },
    { descricao: "Gasolina", valor: 185.00, tipo: "saida", categoriaNome: "Transporte", data: d(2026, 1, 14), mesIdx: 0 },
    { descricao: "Ifood", valor: 67.80, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 1, 22), mesIdx: 0 },
    { descricao: "Restaurante", valor: 143.00, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 1, 25), mesIdx: 0 },

    // Fevereiro
    { descricao: "Salário", valor: 4500, tipo: "entrada", categoriaNome: "Salário", data: d(2026, 2, 5), mesIdx: 1 },
    { descricao: "Freela - Landing Page", valor: 1200, tipo: "entrada", categoriaNome: "Freelance", data: d(2026, 2, 18), mesIdx: 1 },
    { descricao: "Aluguel", valor: 1200, tipo: "saida", categoriaNome: "Moradia", data: d(2026, 2, 5), mesIdx: 1 },
    { descricao: "Internet", valor: 119.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 2, 10), mesIdx: 1 },
    { descricao: "Streaming", valor: 55.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 2, 8), mesIdx: 1 },
    { descricao: "Plano de Saúde", valor: 249.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 2, 15), mesIdx: 1 },
    { descricao: "Academia", valor: 89.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 2, 20), mesIdx: 1 },
    { descricao: "Supermercado", valor: 387.30, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 2, 10), mesIdx: 1 },
    { descricao: "Gasolina", valor: 210.00, tipo: "saida", categoriaNome: "Transporte", data: d(2026, 2, 22), mesIdx: 1 },
    { descricao: "Ifood", valor: 52.50, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 2, 16), mesIdx: 1 },
    { descricao: "Uber", valor: 34.50, tipo: "saida", categoriaNome: "Transporte", data: d(2026, 2, 28), mesIdx: 1 },
    { descricao: "Camiseta", valor: 79.90, tipo: "saida", categoriaNome: "Vestuário", data: d(2026, 2, 14), mesIdx: 1 },
    { descricao: "Curso Udemy", valor: 39.90, tipo: "saida", categoriaNome: "Educação", data: d(2026, 2, 20), mesIdx: 1 },

    // Março
    { descricao: "Salário", valor: 5000, tipo: "entrada", categoriaNome: "Salário", data: d(2026, 3, 5), mesIdx: 2 },
    { descricao: "Dividendos", valor: 200, tipo: "entrada", categoriaNome: "Investimentos", data: d(2026, 3, 10), mesIdx: 2 },
    { descricao: "Aluguel", valor: 1200, tipo: "saida", categoriaNome: "Moradia", data: d(2026, 3, 5), mesIdx: 2 },
    { descricao: "Internet", valor: 119.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 3, 10), mesIdx: 2 },
    { descricao: "Streaming", valor: 55.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 3, 8), mesIdx: 2 },
    { descricao: "Plano de Saúde", valor: 249.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 3, 15), mesIdx: 2 },
    { descricao: "Academia", valor: 89.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 3, 20), mesIdx: 2 },
    { descricao: "Supermercado", valor: 520.30, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 3, 10), mesIdx: 2 },
    { descricao: "Gasolina", valor: 195.00, tipo: "saida", categoriaNome: "Transporte", data: d(2026, 3, 18), mesIdx: 2 },
    { descricao: "Ifood", valor: 78.50, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 3, 22), mesIdx: 2 },
    { descricao: "Farmácia", valor: 89.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 3, 25), mesIdx: 2 },
    { descricao: "Notebook (parcela 1/10)", valor: 279.90, tipo: "saida", categoriaNome: "Educação", data: d(2026, 3, 15), mesIdx: 2 },

    // Abril
    { descricao: "Salário", valor: 5000, tipo: "entrada", categoriaNome: "Salário", data: d(2026, 4, 5), mesIdx: 3 },
    { descricao: "Freela - Site Institucional", valor: 950, tipo: "entrada", categoriaNome: "Freelance", data: d(2026, 4, 20), mesIdx: 3 },
    { descricao: "Aluguel", valor: 1200, tipo: "saida", categoriaNome: "Moradia", data: d(2026, 4, 5), mesIdx: 3 },
    { descricao: "Internet", valor: 119.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 4, 10), mesIdx: 3 },
    { descricao: "Streaming", valor: 55.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 4, 8), mesIdx: 3 },
    { descricao: "Plano de Saúde", valor: 249.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 4, 15), mesIdx: 3 },
    { descricao: "Academia", valor: 89.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 4, 20), mesIdx: 3 },
    { descricao: "Supermercado", valor: 445.80, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 4, 12), mesIdx: 3 },
    { descricao: "Gasolina", valor: 175.00, tipo: "saida", categoriaNome: "Transporte", data: d(2026, 4, 15), mesIdx: 3 },
    { descricao: "Ifood", valor: 63.20, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 4, 19), mesIdx: 3 },
    { descricao: "Notebook (parcela 2/10)", valor: 279.90, tipo: "saida", categoriaNome: "Educação", data: d(2026, 4, 15), mesIdx: 3 },
    { descricao: "Curso Full-Stack (parcela 1/6)", valor: 199.50, tipo: "saida", categoriaNome: "Educação", data: d(2026, 4, 10), mesIdx: 3 },

    // Maio
    { descricao: "Salário", valor: 5000, tipo: "entrada", categoriaNome: "Salário", data: d(2026, 5, 5), mesIdx: 4 },
    { descricao: "Freela - Dashboard", valor: 1500, tipo: "entrada", categoriaNome: "Freelance", data: d(2026, 5, 25), mesIdx: 4 },
    { descricao: "Aluguel", valor: 1200, tipo: "saida", categoriaNome: "Moradia", data: d(2026, 5, 5), mesIdx: 4 },
    { descricao: "Internet", valor: 119.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 5, 10), mesIdx: 4 },
    { descricao: "Streaming", valor: 55.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 5, 8), mesIdx: 4 },
    { descricao: "Plano de Saúde", valor: 249.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 5, 15), mesIdx: 4 },
    { descricao: "Academia", valor: 89.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 5, 20), mesIdx: 4 },
    { descricao: "Supermercado", valor: 510.50, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 5, 12), mesIdx: 4 },
    { descricao: "Gasolina", valor: 220.00, tipo: "saida", categoriaNome: "Transporte", data: d(2026, 5, 18), mesIdx: 4 },
    { descricao: "Restaurante", valor: 185.00, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 5, 24), mesIdx: 4 },
    { descricao: "Notebook (parcela 3/10)", valor: 279.90, tipo: "saida", categoriaNome: "Educação", data: d(2026, 5, 15), mesIdx: 4 },
    { descricao: "Curso Full-Stack (parcela 2/6)", valor: 199.50, tipo: "saida", categoriaNome: "Educação", data: d(2026, 5, 10), mesIdx: 4 },

    // Junho
    { descricao: "Salário", valor: 5200, tipo: "entrada", categoriaNome: "Salário", data: d(2026, 6, 5), mesIdx: 5 },
    { descricao: "Dividendos", valor: 350, tipo: "entrada", categoriaNome: "Investimentos", data: d(2026, 6, 8), mesIdx: 5 },
    { descricao: "Aluguel", valor: 1200, tipo: "saida", categoriaNome: "Moradia", data: d(2026, 6, 5), mesIdx: 5 },
    { descricao: "Internet", valor: 119.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 6, 10), mesIdx: 5 },
    { descricao: "Streaming", valor: 55.90, tipo: "saida", categoriaNome: "Assinaturas", data: d(2026, 6, 8), mesIdx: 5 },
    { descricao: "Plano de Saúde", valor: 249.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 6, 15), mesIdx: 5 },
    { descricao: "Academia", valor: 89.90, tipo: "saida", categoriaNome: "Saúde", data: d(2026, 6, 20), mesIdx: 5 },
    { descricao: "Supermercado", valor: 380.20, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 6, 12), mesIdx: 5 },
    { descricao: "Gasolina", valor: 190.00, tipo: "saida", categoriaNome: "Transporte", data: d(2026, 6, 15), mesIdx: 5 },
    { descricao: "Ifood", valor: 72.30, tipo: "saida", categoriaNome: "Alimentação", data: d(2026, 6, 18), mesIdx: 5 },
    { descricao: "Uber", valor: 45.00, tipo: "saida", categoriaNome: "Transporte", data: d(2026, 6, 22), mesIdx: 5 },
    { descricao: "Cinema", valor: 60.00, tipo: "saida", categoriaNome: "Lazer", data: d(2026, 6, 14), mesIdx: 5 },
    { descricao: "Notebook (parcela 4/10)", valor: 279.90, tipo: "saida", categoriaNome: "Educação", data: d(2026, 6, 15), mesIdx: 5 },
    { descricao: "Curso Full-Stack (parcela 3/6)", valor: 199.50, tipo: "saida", categoriaNome: "Educação", data: d(2026, 6, 10), mesIdx: 5 },
  ]

  console.log("Criando transações...")
  for (const t of transacoesInput) {
    const mesKey = `${2026}-${t.mesIdx + 1}`
    const mesRec = mesPorNum[mesKey]
    const cat = catMap[t.categoriaNome]
    await db.insert(schema.transacoes).values({
      descricao: t.descricao,
      valor: String(t.valor),
      tipo: t.tipo,
      categoriaId: cat.id,
      data: t.data,
      mesId: mesRec.id,
      usuarioId: uid,
    })
  }
  console.log(`  ${transacoesInput.length} transações criadas.`)

  const saldosFinais = [2765.10, 5945.40, 8266.30, 11337.40, 14726.90, 17466.70]
  for (let i = 0; i < mesesRec.length; i++) {
    await db.update(schema.meses)
      .set({ saldoFinal: String(saldosFinais[i]) })
      .where(eq(schema.meses.id, mesesRec[i].id))
  }
  console.log("  Saldos finais atualizados.")

  console.log("Criando contas fixas...")
  const contasFixasData = [
    { nome: "Aluguel", valor: 1200, categoriaNome: "Moradia", diaVencimento: 5 },
    { nome: "Internet", valor: 119.90, categoriaNome: "Assinaturas", diaVencimento: 10 },
    { nome: "Streaming", valor: 55.90, categoriaNome: "Assinaturas", diaVencimento: 8 },
    { nome: "Plano de Saúde", valor: 249.90, categoriaNome: "Saúde", diaVencimento: 15 },
    { nome: "Academia", valor: 89.90, categoriaNome: "Saúde", diaVencimento: 20 },
  ]

  const contasFixasRec = []
  for (const cf of contasFixasData) {
    const [rec] = await db.insert(schema.contasFixas).values({
      nome: cf.nome,
      valor: String(cf.valor),
      categoriaId: catMap[cf.categoriaNome].id,
      diaVencimento: cf.diaVencimento,
      ativa: true,
      usuarioId: uid,
    }).returning()
    contasFixasRec.push(rec)
  }
  console.log(`  ${contasFixasRec.length} contas fixas criadas.`)

  console.log("Criando parcelamentos...")
  const [parcNotebook] = await db.insert(schema.parcelamentos).values({
    descricao: "Notebook Dell",
    tipo: "compra",
    valorTotal: String(2799.00),
    numeroParcelas: 10,
    dataInicio: "2026-03-15",
    observacao: "Notebook Dell Inspiron 15 - 10x sem juros",
    usuarioId: uid,
  }).returning()

  const [parcCurso] = await db.insert(schema.parcelamentos).values({
    descricao: "Curso Full-Stack",
    tipo: "compra",
    valorTotal: String(1197.00),
    numeroParcelas: 6,
    dataInicio: "2026-04-10",
    observacao: "Curso Full-Stack JavaScript - 6x sem juros",
    usuarioId: uid,
  }).returning()
  console.log("  2 parcelamentos criados.")

  console.log("Criando parcelas...")
  const notebookRows = []
  for (let i = 0; i < 10; i++) {
    const venc = gerarDataVencimento("2026-03-15", i)
    const jaPaga = i < 4
    notebookRows.push({
      parcelamentoId: parcNotebook.id,
      numero: i + 1,
      valorOriginal: String(279.90),
      dataVencimento: venc,
      dataPagamento: jaPaga ? venc : null,
      valorPago: jaPaga ? String(279.90) : null,
      status: jaPaga ? "pago" as const : "pendente" as const,
    })
  }

  const cursoRows = []
  for (let i = 0; i < 6; i++) {
    const venc = gerarDataVencimento("2026-04-10", i)
    const jaPaga = i < 3
    cursoRows.push({
      parcelamentoId: parcCurso.id,
      numero: i + 1,
      valorOriginal: String(199.50),
      dataVencimento: venc,
      dataPagamento: jaPaga ? venc : null,
      valorPago: jaPaga ? String(199.50) : null,
      status: jaPaga ? "pago" as const : "pendente" as const,
    })
  }

  await db.insert(schema.parcelas).values([...notebookRows, ...cursoRows])
  console.log(`  ${notebookRows.length + cursoRows.length} parcelas criadas.`)

  console.log("\nSeed concluído com sucesso!")
  console.log(`Email: ${EMAIL} / Senha: 123456`)
  process.exit(0)
}

main().catch((err) => {
  console.error("Erro no seed:", err)
  process.exit(1)
})
