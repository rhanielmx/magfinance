export interface Usuario {
  id: string
  nome: string
  email: string
}

export interface Categoria {
  id: string
  nome: string
  tipoPadrao: "entrada" | "saida"
  cor: string
  icone: string
  usuarioId: string
}

export interface ContaFixa {
  id: string
  nome: string
  valor: number
  categoriaId: string
  diaVencimento: number
  ativa: boolean
  usuarioId: string
}

export interface Transacao {
  id: string
  descricao: string
  valor: number
  tipo: "entrada" | "saida"
  categoriaId: string
  data: string
  mesId: string
  contaFixaId?: string
  usuarioId: string
}

export interface Mes {
  id: string
  ano: number
  mes: number
  saldoInicial: number
  saldoFinal: number
  orcado: number
  usuarioId: string
}

export interface Parcelamento {
  id: string
  descricao: string
  tipo: "emprestimo" | "compra"
  valorTotal: number
  numeroParcelas: number
  dataInicio: string
  observacao?: string
  usuarioId: string
}

export interface Parcela {
  id: string
  parcelamentoId: string
  numero: number
  valorOriginal: number
  dataVencimento: string
  dataPagamento?: string
  valorPago?: number
  status: "pendente" | "pago" | "atrasado"
}

export interface DashboardMes {
  mes: Mes
  saldoAtual: number
  receitaTotal: number
  gastoTotal: number
  gastoPorCategoria: { categoriaId: string; categoriaNome: string; total: number }[]
  parcelasAVencer: Parcela[]
}
