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
  const [erro, setErro] = useState("")

  useEffect(() => {
    async function carregar() {
      try {
        const meses = await api.get<Mes[]>("/meses")
        if (meses.length === 0) {
          setErro("Nenhum mês encontrado. Crie um mês no Planejamento.")
          return
        }
        const [dashboard, contasData] = await Promise.all([
          api.get<DashboardData>(`/meses/${meses[0].id}`),
          api.get<ContaFixa[]>("/contas-fixas?ativas=true"),
        ])
        setData(dashboard)
        setContas(contasData)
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

  const { mes, saldoAtual, receitaTotal, gastoTotal, gastoPorCategoria, parcelasAVencer } = data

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
          {gastoPorCategoria.length === 0 && receitaTotal === 0 ? (
            <p className="text-sm text-muted-foreground font-sans">Nenhuma transação registrada.</p>
          ) : null}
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
