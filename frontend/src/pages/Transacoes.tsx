import { useEffect, useState } from "react"
import { api } from "../lib/api"

interface Transacao {
  id: string
  descricao: string
  valor: number
  tipo: "entrada" | "saida"
  categoriaId: string
  data: string
  mesId: string
}

interface Categoria {
  id: string
  nome: string
  tipoPadrao: "entrada" | "saida"
  cor: string
}

interface Mes {
  id: string
  ano: number
  mes: number
}

const vazia = { descricao: "", valor: 0, tipo: "saida" as const, categoriaId: "", data: "", mesId: "" }

export function TransacoesPage() {
  const [txns, setTxns] = useState<Transacao[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [meses, setMeses] = useState<Mes[]>([])
  const [filtroTipo, setFiltroTipo] = useState("")
  const [modal, setModal] = useState(false)
  const [editando, setEditando] = useState<string | null>(null)
  const [form, setForm] = useState(vazia)
  const [erro, setErro] = useState("")

  function carregar() {
    const params = new URLSearchParams()
    if (filtroTipo) params.set("tipo", filtroTipo)
    api.get<Transacao[]>(`/transacoes?${params}`).then(setTxns).catch(() => {})
  }

  useEffect(() => {
    carregar()
    api.get<Categoria[]>("/categorias").then(setCategorias).catch(() => {})
    api.get<Mes[]>("/meses").then(setMeses).catch(() => {})
  }, [filtroTipo])

  function abrirCriar() {
    setEditando(null)
    const mesAtual = meses[0]
    setForm({ ...vazia, data: new Date().toISOString().split("T")[0], mesId: mesAtual?.id ?? "" })
    setErro("")
    setModal(true)
  }

  function abrirEditar(t: Transacao) {
    setEditando(t.id)
    setForm({ descricao: t.descricao, valor: t.valor, tipo: t.tipo, categoriaId: t.categoriaId, data: t.data, mesId: t.mesId })
    setErro("")
    setModal(true)
  }

  async function salvar() {
    setErro("")
    try {
      if (editando) {
        await api.put(`/transacoes/${editando}`, form)
      } else {
        await api.post("/transacoes", form)
      }
      setModal(false)
      carregar()
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro")
    }
  }

  async function deletar(id: string) {
    if (!confirm("Excluir esta transação?")) return
    await api.delete(`/transacoes/${id}`)
    carregar()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {["", "entrada", "saida"].map((t) => (
            <button
              key={t}
              onClick={() => setFiltroTipo(t)}
              className={`px-3 py-1.5 rounded text-xs font-sans transition-colors ${
                filtroTipo === t ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              {t === "" ? "Todas" : t === "entrada" ? "Entradas" : "Saídas"}
            </button>
          ))}
        </div>
        <button onClick={abrirCriar} className="px-5 py-2.5 rounded bg-primary text-primary-foreground text-sm font-sans font-medium hover:opacity-90 transition-opacity">
          + Nova Transação
        </button>
      </div>

      <div className="bg-card rounded overflow-hidden">
        <div className="grid grid-cols-[280px_140px_100px_120px_100px_80px] gap-1 px-4 py-3 text-xs text-muted-foreground font-sans tracking-wider uppercase bg-muted">
          <span>Descrição</span><span>Categoria</span><span>Data</span><span>Valor</span><span>Tipo</span><span></span>
        </div>
        {txns.map((t) => {
          const cat = categorias.find((c) => c.id === t.categoriaId)
          const dotColor = t.tipo === "entrada" ? "bg-success-foreground" : "bg-primary"
          return (
            <div key={t.id} className="grid grid-cols-[280px_140px_100px_120px_100px_80px] gap-1 px-4 py-3 items-center border-t border-border hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-2.5">
                <div className={`w-2 h-2 rounded-full ${dotColor} shrink-0`} />
                <span className="text-sm text-foreground font-sans truncate">{t.descricao}</span>
              </div>
              <span className="text-sm text-muted-foreground font-sans">{cat?.nome ?? "-"}</span>
              <span className="text-sm text-muted-foreground font-sans">{t.data.split("-").reverse().join("/")}</span>
              <span className={`text-sm font-sans ${t.tipo === "entrada" ? "text-success-foreground" : "text-foreground"}`}>
                {t.tipo === "entrada" ? "+" : "-"} R$ {Number(t.valor).toFixed(2).replace(".", ",")}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-sans w-fit ${
                t.tipo === "entrada" ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"
              }`}>
                {t.tipo === "entrada" ? "Entrada" : "Saída"}
              </span>
              <button onClick={() => deletar(t.id)} className="text-xs text-muted-foreground hover:text-destructive font-sans transition-colors">
                Excluir
              </button>
            </div>
          )
        })}
        {txns.length === 0 && (
          <p className="p-6 text-sm text-muted-foreground font-sans text-center">Nenhuma transação encontrada.</p>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setModal(false)}>
          <div className="bg-card rounded p-6 w-full max-w-md mx-4 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-lg text-card-foreground mb-4">{editando ? "Editar" : "Nova"} Transação</h3>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Descrição</label>
                <input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Ex: Salário, Mercado" className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Valor</label>
                <input type="number" step="0.01" value={form.valor} onChange={(e) => setForm({ ...form, valor: Number(e.target.value) })} placeholder="0,00" className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Tipo</label>
                <div className="flex gap-2">
                  <button onClick={() => setForm({ ...form, tipo: "saida" })} className={`flex-1 py-2 rounded text-sm font-sans transition-colors ${form.tipo === "saida" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>Saída</button>
                  <button onClick={() => setForm({ ...form, tipo: "entrada" })} className={`flex-1 py-2 rounded text-sm font-sans transition-colors ${form.tipo === "entrada" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>Entrada</button>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Categoria</label>
                <select value={form.categoriaId} onChange={(e) => setForm({ ...form, categoriaId: e.target.value })} className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="">Selecione uma categoria</option>
                  {categorias.filter((c) => c.tipoPadrao === form.tipo).map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.nome}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Data</label>
                <input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              {erro && <p className="text-sm text-destructive font-sans">{erro}</p>}
              <div className="flex gap-2 mt-2">
                <button onClick={() => setModal(false)} className="flex-1 py-2.5 rounded bg-muted text-foreground text-sm font-sans font-medium">Cancelar</button>
                <button onClick={salvar} className="flex-1 py-2.5 rounded bg-primary text-primary-foreground text-sm font-sans font-medium">Salvar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
