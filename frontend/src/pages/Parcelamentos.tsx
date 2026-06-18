import { useEffect, useState } from "react"
import { api } from "../lib/api"

interface Parcela {
  id: string
  numero: number
  valorOriginal: number
  dataVencimento: string
  status: "pendente" | "pago" | "atrasado"
  valorPago?: number
}

interface Parcelamento {
  id: string
  descricao: string
  tipo: "emprestimo" | "compra"
  valorTotal: number
  numeroParcelas: number
  dataInicio: string
  observacao?: string
  parcelas: Parcela[]
  parcelasPagas: number
  totalPago: number
  totalRestante: number
}

const vazio = { descricao: "", tipo: "compra" as "compra" | "emprestimo", valorTotal: 0, numeroParcelas: 1, dataInicio: "", parcelasPagas: 0 }

export function ParcelamentosPage() {
  const [lista, setLista] = useState<Parcelamento[]>([])
  const [modal, setModal] = useState(false)
  const [expandido, setExpandido] = useState<string | null>(null)
  const [form, setForm] = useState(vazio)
  const [erro, setErro] = useState("")

  function carregar() {
    api.get<Parcelamento[]>("/parcelamentos").then(setLista).catch(() => {})
  }

  useEffect(() => { carregar() }, [])

  async function salvar() {
    setErro("")
    try {
      await api.post("/parcelamentos", form)
      setModal(false)
      setForm(vazio)
      carregar()
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro")
    }
  }

  async function pagarParcela(parcelaId: string) {
    await api.patch(`/parcelas/${parcelaId}/pagar`, {})
    carregar()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button onClick={() => { setModal(true); setErro("") }} className="px-5 py-2.5 rounded bg-primary text-primary-foreground text-sm font-sans font-medium hover:opacity-90 transition-opacity">
          + Novo Parcelamento
        </button>
      </div>

      {lista.map((p) => {
        const total = p.numeroParcelas
        const pagas = p.parcelasPagas
        const pct = total > 0 ? (pagas / total) * 100 : 0
        const cor = p.tipo === "emprestimo" ? "bg-primary" : "bg-warning-foreground"

        return (
          <div key={p.id} className="bg-card rounded p-6 flex flex-col gap-4">
            <div className="flex items-center gap-5">
              <div className={`w-1 h-12 rounded ${cor} shrink-0`} />
              <div className="flex-1 min-w-0">
                <h3 className="font-serif text-lg text-card-foreground">{p.descricao}</h3>
                <p className="text-sm text-muted-foreground font-sans">
                  {p.tipo === "emprestimo" ? "Empréstimo" : "Compra"} &middot; R$ {Number(p.valorTotal).toFixed(2).replace(".", ",")} &middot; {p.numeroParcelas}x de R$ {(Number(p.valorTotal) / p.numeroParcelas).toFixed(2).replace(".", ",")}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className="text-sm text-card-foreground font-sans font-medium">{pagas}/{total} pagas</span>
                <div className="w-28 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className={`h-full rounded-full ${cor} transition-all`} style={{ width: `${pct}%` }} />
                </div>
              </div>
              <button onClick={() => setExpandido(expandido === p.id ? null : p.id)} className="text-sm text-primary font-sans hover:underline shrink-0">
                {expandido === p.id ? "Recolher" : "Detalhes"}
              </button>
            </div>

            {expandido === p.id && (
              <div className="border-t border-border pt-3 flex flex-col gap-1.5">
                {p.parcelas.map((par) => (
                  <div key={par.id} className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-muted/50">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground font-sans w-6">{par.numero}ª</span>
                      <span className="text-sm text-foreground font-sans">R$ {Number(par.valorOriginal).toFixed(2).replace(".", ",")}</span>
                      <span className="text-xs text-muted-foreground font-sans">{par.dataVencimento.split("-").reverse().join("/")}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-sans ${
                        par.status === "pago" ? "bg-success text-success-foreground" :
                        par.status === "atrasado" ? "bg-warning text-warning-foreground" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {par.status === "pago" ? "Pago" : par.status === "atrasado" ? "Atrasado" : "Pendente"}
                      </span>
                      {par.status !== "pago" && (
                        <button onClick={() => pagarParcela(par.id)} className="text-xs text-primary hover:underline font-sans">
                          Pagar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}

      {lista.length === 0 && (
        <p className="text-sm text-muted-foreground font-sans text-center py-8">Nenhum parcelamento cadastrado.</p>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setModal(false)}>
          <div className="bg-card rounded p-6 w-full max-w-md mx-4 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-lg text-card-foreground mb-4">Novo Parcelamento</h3>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Descrição</label>
                <input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Ex: Geladeira, Curso" className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Tipo</label>
                <div className="flex gap-2">
                  <button onClick={() => setForm({ ...form, tipo: "compra" })} className={`flex-1 py-2 rounded text-sm font-sans ${form.tipo === "compra" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>Compra</button>
                  <button onClick={() => setForm({ ...form, tipo: "emprestimo" })} className={`flex-1 py-2 rounded text-sm font-sans ${form.tipo === "emprestimo" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>Empréstimo</button>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Valor Total</label>
                <input type="number" step="0.01" value={form.valorTotal} onChange={(e) => setForm({ ...form, valorTotal: Number(e.target.value) })} placeholder="0,00" className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Número de Parcelas</label>
                <input type="number" min="1" value={form.numeroParcelas} onChange={(e) => setForm({ ...form, numeroParcelas: Number(e.target.value) })} placeholder="Ex: 12" className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Data da Primeira Parcela</label>
                <input type="date" value={form.dataInicio} onChange={(e) => setForm({ ...form, dataInicio: e.target.value })} className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Parcelas já Pagas</label>
                <input type="number" min="0" value={form.parcelasPagas} onChange={(e) => setForm({ ...form, parcelasPagas: Number(e.target.value) })} placeholder="0" className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              {erro && <p className="text-sm text-destructive font-sans">{erro}</p>}
              <div className="flex gap-2 mt-2">
                <button onClick={() => setModal(false)} className="flex-1 py-2.5 rounded bg-muted text-foreground text-sm font-sans">Cancelar</button>
                <button onClick={salvar} className="flex-1 py-2.5 rounded bg-primary text-primary-foreground text-sm font-sans">Salvar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
