import {
  pgTable,
  uuid,
  varchar,
  decimal,
  integer,
  boolean,
  date,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core"

export const tipoTransacaoEnum = pgEnum("tipo_transacao", ["entrada", "saida"])

export const tipoParcelamentoEnum = pgEnum("tipo_parcelamento", [
  "emprestimo",
  "compra",
])

export const usuarios = pgTable("usuarios", {
  id: uuid("id").defaultRandom().primaryKey(),
  nome: varchar("nome", { length: 80 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  senha: varchar("senha", { length: 255 }).notNull(),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
})

export const statusParcelaEnum = pgEnum("status_parcela", [
  "pendente",
  "pago",
  "atrasado",
])

export const categorias = pgTable("categorias", {
  id: uuid("id").defaultRandom().primaryKey(),
  nome: varchar("nome", { length: 50 }).notNull(),
  tipoPadrao: tipoTransacaoEnum("tipo_padrao").notNull(),
  cor: varchar("cor", { length: 7 }).notNull(),
  icone: varchar("icone", { length: 30 }).notNull(),
  usuarioId: uuid("usuario_id")
    .notNull()
    .references(() => usuarios.id),
})

export const contasFixas = pgTable("contas_fixas", {
  id: uuid("id").defaultRandom().primaryKey(),
  nome: varchar("nome", { length: 80 }).notNull(),
  valor: decimal("valor", { precision: 10, scale: 2 }).notNull(),
  categoriaId: uuid("categoria_id")
    .notNull()
    .references(() => categorias.id),
  diaVencimento: integer("dia_vencimento").notNull(),
  ativa: boolean("ativa").notNull().default(true),
  usuarioId: uuid("usuario_id")
    .notNull()
    .references(() => usuarios.id),
})

export const meses = pgTable("meses", {
  id: uuid("id").defaultRandom().primaryKey(),
  ano: integer("ano").notNull(),
  mes: integer("mes").notNull(),
  saldoInicial: decimal("saldo_inicial", { precision: 10, scale: 2 }).notNull(),
  saldoFinal: decimal("saldo_final", { precision: 10, scale: 2 }).notNull(),
  orcado: decimal("orcado", { precision: 10, scale: 2 }).notNull().default("0"),
  usuarioId: uuid("usuario_id")
    .notNull()
    .references(() => usuarios.id),
})

export const transacoes = pgTable("transacoes", {
  id: uuid("id").defaultRandom().primaryKey(),
  descricao: varchar("descricao", { length: 200 }).notNull(),
  valor: decimal("valor", { precision: 10, scale: 2 }).notNull(),
  tipo: tipoTransacaoEnum("tipo").notNull(),
  categoriaId: uuid("categoria_id")
    .notNull()
    .references(() => categorias.id),
  data: date("data").notNull(),
  mesId: uuid("mes_id")
    .notNull()
    .references(() => meses.id),
  contaFixaId: uuid("conta_fixa_id").references(() => contasFixas.id),
  usuarioId: uuid("usuario_id")
    .notNull()
    .references(() => usuarios.id),
})

export const parcelamentos = pgTable("parcelamentos", {
  id: uuid("id").defaultRandom().primaryKey(),
  descricao: varchar("descricao", { length: 200 }).notNull(),
  tipo: tipoParcelamentoEnum("tipo").notNull(),
  valorTotal: decimal("valor_total", { precision: 10, scale: 2 }).notNull(),
  numeroParcelas: integer("numero_parcelas").notNull(),
  dataInicio: date("data_inicio").notNull(),
  observacao: varchar("observacao", { length: 500 }),
  usuarioId: uuid("usuario_id")
    .notNull()
    .references(() => usuarios.id),
})

export const parcelas = pgTable("parcelas", {
  id: uuid("id").defaultRandom().primaryKey(),
  parcelamentoId: uuid("parcelamento_id")
    .notNull()
    .references(() => parcelamentos.id),
  numero: integer("numero").notNull(),
  valorOriginal: decimal("valor_original", { precision: 10, scale: 2 }).notNull(),
  dataVencimento: date("data_vencimento").notNull(),
  dataPagamento: date("data_pagamento"),
  valorPago: decimal("valor_pago", { precision: 10, scale: 2 }),
  status: statusParcelaEnum("status").notNull().default("pendente"),
})
