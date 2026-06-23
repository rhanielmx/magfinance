import { useEffect, useState } from "react"
import { api } from "../lib/api"

interface Mes {
  id: string
  ano: number
  mes: number
  saldoInicial: number
  saldoFinal: number
  orcado: number
}

interface DashboardData {
  mes: Mes
  saldoAtual: number
  receitaTotal: number
  gastoTotal: number
  gastoPorCategoria: { categoriaId: string; categoriaNome: string; total: number }[]
  parcelasAVencer: { id: string; descricao: string; numero: number; valorOriginal: number; dataVencimento: string; status: string }[]
}

interface TransacaoResumida {
  id: string
  descricao: string
  valor: number
  tipo: "entrada" | "saida"
  data: string
  categoriaId: string
}

interface ContaFixa {
  id: string
  nome: string
  valor: number
  diaVencimento: number
  ativa: boolean
}

function formatar(valor: number | string) {
  return `R$ ${Number(valor).toFixed(2).replace(".", ",")}`
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [contas, setContas] = useState<ContaFixa[]>([])
  const [transacoes, setTransacoes] = useState<TransacaoResumida[]>([])
  const [erro, setErro] = useState("")

  useEffect(() => {
    async function carregar() {
      try {
        const meses = await api.get<Mes[]>("/meses")
        if (meses.length === 0) {
          setErro("Nenhum mês encontrado. Crie um mês no Planejamento.")
          return
        }
        const mesId = meses[0].id
        const [dashboard, contasData, transacoesData] = await Promise.all([
          api.get<DashboardData>(`/meses/${mesId}`),
          api.get<ContaFixa[]>("/contas-fixas?ativas=true"),
          api.get<TransacaoResumida[]>(`/transacoes?mesId=${mesId}&limit=5`),
        ])
        setData(dashboard)
        setContas(contasData)
        setTransacoes(transacoesData)
      } catch (err) {
        setErro(err instanceof Error ? err.message : "Erro ao carregar")
      }
    }
    carregar()
  }, [])

  if (erro) {
    return <p className="text-sm text-muted-foreground font-sans">{erro}</p>
  }

  if (!data) {
    return <p className="text-sm text-muted-foreground font-sans">Carregando...</p>
  }

  const { mes, saldoAtual, receitaTotal, gastoTotal, parcelasAVencer } = data

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-card rounded p-5 flex flex-col gap-1">
          <span className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Saldo Atual</span>
          <span className="font-serif text-3xl text-card-foreground">{formatar(saldoAtual)}</span>
        </div>
        <div className="bg-card rounded p-5 flex flex-col gap-1">
          <span className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Gasto no Mês</span>
          <span className="font-serif text-3xl text-card-foreground">{formatar(gastoTotal)}</span>
          <span className="text-xs text-muted-foreground font-sans">{mes.orcado > 0 ? `${Math.round((gastoTotal / mes.orcado) * 100)}% do orçado` : ""}</span>
        </div>
        <div className="bg-card rounded p-5 flex flex-col gap-1">
          <span className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Receitas do Mês</span>
          <span className="font-serif text-3xl text-card-foreground">{formatar(receitaTotal)}</span>
        </div>
        <div className="bg-card rounded p-5 flex flex-col gap-1">
          <span className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Parcelas a Vencer</span>
          <span className="font-serif text-3xl text-card-foreground">{parcelasAVencer.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="flex flex-col gap-3">
          <h3 className="font-serif text-lg text-foreground">Últimas Transações</h3>
          {transacoes.length === 0 ? (
            <p className="text-sm text-muted-foreground font-sans">Nenhuma transação registrada.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {transacoes.map((t) => (
                <div key={t.id} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${t.tipo === "entrada" ? "bg-green-500" : "bg-red-400"}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground font-sans truncate">{t.descricao}</p>
                    <p className="text-xs text-muted-foreground font-sans">{new Date(t.data + "T00:00:00").toLocaleDateString("pt-BR")}</p>
                  </div>
                  <span className={`text-sm font-sans ${t.tipo === "entrada" ? "text-green-600" : "text-foreground"}`}>
                    {t.tipo === "entrada" ? "+" : "-"}{formatar(t.valor)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-serif text-lg text-foreground">Próximas Contas</h3>
          {contas.length === 0 ? (
            <p className="text-sm text-muted-foreground font-sans">Nenhuma conta fixa cadastrada.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {contas.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground font-sans">{c.nome}</p>
                    <p className="text-xs text-muted-foreground font-sans">Vence dia {c.diaVencimento}</p>
                  </div>
                  <span className="text-sm text-foreground font-sans">{formatar(c.valor)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
