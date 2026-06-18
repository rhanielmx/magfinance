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
}

const mesesNome = ["", "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]

export function PlanejamentoPage() {
  const [meses, setMeses] = useState<Mes[]>([])
  const [indice, setIndice] = useState(0)
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [criando, setCriando] = useState(false)
  const [saldoInput, setSaldoInput] = useState("")
  const [orcadoInput, setOrcadoInput] = useState("")
  const [erro, setErro] = useState("")
  const [editandoOrcado, setEditandoOrcado] = useState(false)
  const [orcadoEditValue, setOrcadoEditValue] = useState("")

  function carregarMeses() {
    api.get<Mes[]>("/meses").then((m) => {
      setMeses(m)
      setIndice(0)
      setCriando(m.length === 0)
    }).catch(() => {})
  }

  useEffect(() => { carregarMeses() }, [])

  useEffect(() => {
    const m = meses[indice]
    if (!m) { setDashboard(null); return }
    api.get<DashboardData>(`/meses/${m.id}`).then(setDashboard).catch(() => {})
  }, [meses, indice])

  async function criarMes() {
    const agora = new Date()
    const ano = agora.getFullYear()
    const mes = agora.getMonth() + 1
    setErro("")
    try {
      const m = await api.post<Mes>("/meses", {
        ano,
        mes,
        saldoInicial: Number(saldoInput) || 0,
        orcado: Number(orcadoInput) || 0,
      })
      setMeses((prev) => [m, ...prev])
      setIndice(0)
      setCriando(false)
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro")
    }
  }

  async function salvarOrcamento() {
    const m = meses[indice]
    if (!m) return
    const valor = Number(orcadoEditValue)
    if (isNaN(valor) || valor < 0) return
    try {
      const atualizado = await api.put<Mes>(`/meses/${m.id}`, { orcado: valor })
      setMeses((prev) => prev.map((x) => (x.id === m.id ? atualizado : x)))
      setEditandoOrcado(false)
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro")
    }
  }

  if (criando) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16">
        <p className="text-sm text-muted-foreground font-sans">Nenhum mês encontrado. Vamos criar o primeiro.</p>
        <input type="number" step="0.01" value={saldoInput} onChange={(e) => setSaldoInput(e.target.value)} placeholder="Saldo inicial (quanto tem hoje?)" className="w-full max-w-xs px-3 py-2.5 rounded bg-card border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
        <input type="number" step="0.01" value={orcadoInput} onChange={(e) => setOrcadoInput(e.target.value)} placeholder="Orçamento do mês (quanto planeja gastar?)" className="w-full max-w-xs px-3 py-2.5 rounded bg-card border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
        {erro && <p className="text-sm text-destructive font-sans">{erro}</p>}
        <button onClick={criarMes} className="px-6 py-2.5 rounded bg-primary text-primary-foreground text-sm font-sans font-medium">Iniciar Mês</button>
      </div>
    )
  }

  if (!dashboard) return <p className="text-sm text-muted-foreground font-sans">Carregando...</p>

  const { mes, gastoTotal, receitaTotal } = dashboard
  const restante = Number(mes.orcado) - gastoTotal
  const label = `${mesesNome[mes.mes]} ${mes.ano}`

  function iniciarEditarOrcado() {
    setOrcadoEditValue(String(Number(mes.orcado)))
    setEditandoOrcado(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <button onClick={() => setIndice((i) => Math.min(i + 1, meses.length - 1))} className="text-primary font-sans hover:underline text-sm">&larr; Anterior</button>
        <span className="font-serif text-xl text-foreground">{label}</span>
        <button onClick={() => setIndice((i) => Math.max(i - 1, 0))} className="text-primary font-sans hover:underline text-sm">Próximo &rarr;</button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded p-5 flex flex-col gap-1 cursor-pointer hover:opacity-80 transition-opacity" onClick={iniciarEditarOrcado}>
          <span className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Orçado</span>
          {editandoOrcado ? (
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.01"
                value={orcadoEditValue}
                onChange={(e) => setOrcadoEditValue(e.target.value)}
                className="w-32 px-2 py-1 rounded bg-background border border-border text-sm text-foreground font-sans focus:outline-none focus:ring-2 focus:ring-primary"
                autoFocus
                onKeyDown={(e) => { if (e.key === "Enter") salvarOrcamento(); if (e.key === "Escape") setEditandoOrcado(false) }}
              />
              <button onClick={salvarOrcamento} className="text-xs text-primary font-sans hover:underline">Salvar</button>
              <button onClick={() => setEditandoOrcado(false)} className="text-xs text-muted-foreground font-sans hover:underline">Cancelar</button>
            </div>
          ) : (
            <span className="font-serif text-2xl text-card-foreground">R$ {Number(mes.orcado).toFixed(2).replace(".", ",")}</span>
          )}
        </div>
        <div className="bg-card rounded p-5 flex flex-col gap-1">
          <span className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Gasto</span>
          <span className="font-serif text-2xl text-card-foreground">R$ {Number(gastoTotal).toFixed(2).replace(".", ",")}</span>
        </div>
        <div className="bg-card rounded p-5 flex flex-col gap-1">
          <span className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Restante</span>
          <span className={`font-serif text-2xl ${restante >= 0 ? "text-success-foreground" : "text-destructive"}`}>
            R$ {restante.toFixed(2).replace(".", ",")}
          </span>
        </div>
      </div>

      <div>
        <h3 className="font-serif text-lg text-foreground mb-3">Gastos por Categoria</h3>
        {dashboard.gastoPorCategoria.length === 0 ? (
          <p className="text-sm text-muted-foreground font-sans">Nenhum gasto registrado neste mês.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {dashboard.gastoPorCategoria.sort((a, b) => b.total - a.total).map((g) => (
              <div key={g.categoriaId} className="flex items-center gap-3">
                <span className="text-sm text-foreground font-sans w-28 shrink-0">{g.categoriaNome}</span>
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min((g.total / (Number(mes.orcado) || 1)) * 100, 100)}%` }} />
                </div>
                <span className="text-sm text-muted-foreground font-sans w-20 text-right">R$ {Number(g.total).toFixed(2).replace(".", ",")}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
