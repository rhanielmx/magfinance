import { z } from "zod"

export const registerSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório").max(80),
  email: z.string().email("Email inválido").max(255),
  senha: z.string().min(6, "Senha deve ter no mínimo 6 caracteres").max(100),
})

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  senha: z.string().min(1, "Senha é obrigatória"),
})

export const categoriaSchema = z.object({
  id: z.string().uuid(),
  nome: z.string().min(1).max(50),
  tipoPadrao: z.enum(["entrada", "saida"]),
  cor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  icone: z.string().max(30),
})

export const createCategoriaSchema = categoriaSchema.omit({ id: true })

export const contaFixaSchema = z.object({
  id: z.string().uuid(),
  nome: z.string().min(1).max(80),
  valor: z.number().positive(),
  categoriaId: z.string().uuid(),
  diaVencimento: z.number().int().min(1).max(31),
  ativa: z.boolean(),
  usuarioId: z.string().uuid(),
})

export const createContaFixaSchema = contaFixaSchema.omit({ id: true, usuarioId: true })

export const mesSchema = z.object({
  id: z.string().uuid(),
  ano: z.number().int().min(2020).max(2099),
  mes: z.number().int().min(1).max(12),
  saldoInicial: z.number(),
  saldoFinal: z.number(),
  orcado: z.number(),
  usuarioId: z.string().uuid(),
})

export const createMesSchema = z.object({
  ano: z.number().int().min(2020).max(2099),
  mes: z.number().int().min(1).max(12),
  saldoInicial: z.number(),
  orcado: z.number().min(0).default(0),
})

export const updateMesSchema = z.object({
  orcado: z.number().min(0),
})

export const transacaoSchema = z.object({
  id: z.string().uuid(),
  descricao: z.string().min(1).max(200),
  valor: z.number().positive(),
  tipo: z.enum(["entrada", "saida"]),
  categoriaId: z.string().uuid(),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mesId: z.string().uuid(),
  contaFixaId: z.string().uuid().optional(),
  usuarioId: z.string().uuid(),
})

export const createTransacaoSchema = transacaoSchema.omit({ id: true, usuarioId: true })

export const parcelamentoSchema = z.object({
  id: z.string().uuid(),
  descricao: z.string().min(1).max(200),
  tipo: z.enum(["emprestimo", "compra"]),
  valorTotal: z.number().positive(),
  numeroParcelas: z.number().int().positive(),
  dataInicio: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  observacao: z.string().max(500).optional(),
  usuarioId: z.string().uuid(),
})

export const createParcelamentoSchema = parcelamentoSchema.omit({ id: true, usuarioId: true })

export const parcelaSchema = z.object({
  id: z.string().uuid(),
  parcelamentoId: z.string().uuid(),
  numero: z.number().int().positive(),
  valorOriginal: z.number().positive(),
  dataVencimento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dataPagamento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  valorPago: z.number().positive().optional(),
  status: z.enum(["pendente", "pago", "atrasado"]),
})
