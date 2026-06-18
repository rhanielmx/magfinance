import { useEffect, useState } from "react"
import { api } from "../lib/api"

interface ContaFixa {
  id: string
  nome: string
  valor: number
  categoriaId: string
  diaVencimento: number
  ativa: boolean
}

interface Categoria {
  id: string
  nome: string
  tipoPadrao: "entrada" | "saida"
  cor: string
}

const vazia = { nome: "", valor: 0, categoriaId: "", diaVencimento: 1, ativa: true }

export function ContasFixasPage() {
  const [contas, setContas] = useState<ContaFixa[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [modal, setModal] = useState(false)
  const [editando, setEditando] = useState<string | null>(null)
  const [form, setForm] = useState(vazia)
  const [erro, setErro] = useState("")

  useEffect(() => {
    api.get<ContaFixa[]>("/contas-fixas").then(setContas).catch(() => {})
    api.get<Categoria[]>("/categorias").then(setCategorias).catch(() => {})
  }, [])

  function abrirCriar() {
    setEditando(null)
    setForm(vazia)
    setErro("")
    setModal(true)
  }

  function abrirEditar(c: ContaFixa) {
    setEditando(c.id)
    setForm({ nome: c.nome, valor: c.valor, categoriaId: c.categoriaId, diaVencimento: c.diaVencimento, ativa: c.ativa })
    setErro("")
    setModal(true)
  }

  async function salvar() {
    setErro("")
    try {
      if (editando) {
        const atualizada = await api.put<ContaFixa>(`/contas-fixas/${editando}`, form)
        setContas((prev) => prev.map((c) => (c.id === editando ? atualizada : c)))
      } else {
        const criada = await api.post<ContaFixa>("/contas-fixas", form)
        setContas((prev) => [...prev, criada])
      }
      setModal(false)
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro")
    }
  }

  async function toggleAtiva(c: ContaFixa) {
    const atualizada = await api.put<ContaFixa>(`/contas-fixas/${c.id}`, { ativa: !c.ativa })
    setContas((prev) => prev.map((p) => (p.id === c.id ? atualizada : p)))
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button onClick={abrirCriar} className="px-5 py-2.5 rounded bg-primary text-primary-foreground text-sm font-sans font-medium hover:opacity-90 transition-opacity">
          + Nova Conta Fixa
        </button>
      </div>

      <div className="bg-card rounded overflow-hidden">
        <div className="grid grid-cols-[260px_180px_120px_120px_1fr] gap-1 px-4 py-3 text-xs text-muted-foreground font-sans tracking-wider uppercase bg-muted">
          <span>Nome</span>
          <span>Categoria</span>
          <span>Valor</span>
          <span>Vencimento</span>
          <span>Status</span>
        </div>
        {contas.map((c) => {
          const cat = categorias.find((cat) => cat.id === c.categoriaId)
          return (
            <div key={c.id} className="grid grid-cols-[260px_180px_120px_120px_1fr] gap-1 px-4 py-3 items-center border-t border-border hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => abrirEditar(c)}>
              <span className="text-sm text-foreground font-sans">{c.nome}</span>
              <span className="text-sm text-muted-foreground font-sans">{cat?.nome ?? "-"}</span>
              <span className="text-sm text-foreground font-sans">R$ {Number(c.valor).toFixed(2).replace(".", ",")}</span>
              <span className="text-sm text-muted-foreground font-sans">Dia {c.diaVencimento}</span>
              <button
                onClick={(e) => { e.stopPropagation(); toggleAtiva(c) }}
                className={`px-3 py-1 rounded text-xs font-sans font-medium w-fit ${
                  c.ativa ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {c.ativa ? "Ativa" : "Inativa"}
              </button>
            </div>
          )
        })}
        {contas.length === 0 && (
          <p className="p-6 text-sm text-muted-foreground font-sans text-center">Nenhuma conta fixa cadastrada.</p>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setModal(false)}>
          <div className="bg-card rounded p-6 w-full max-w-md mx-4 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-lg text-card-foreground mb-4">{editando ? "Editar" : "Nova"} Conta Fixa</h3>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Nome</label>
                <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Ex: Aluguel, Internet" className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Valor Mensal</label>
                <input type="number" step="0.01" value={form.valor} onChange={(e) => setForm({ ...form, valor: Number(e.target.value) })} placeholder="0,00" className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Categoria</label>
                <select value={form.categoriaId} onChange={(e) => setForm({ ...form, categoriaId: e.target.value })} className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="">Selecione uma categoria</option>
                  {categorias.filter((c) => c.tipoPadrao === "saida").map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.nome}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Dia do Vencimento</label>
                <input type="number" min="1" max="31" value={form.diaVencimento} onChange={(e) => setForm({ ...form, diaVencimento: Number(e.target.value) })} placeholder="Ex: 15" className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              {erro && <p className="text-sm text-destructive font-sans">{erro}</p>}
              <div className="flex gap-2 mt-2">
                <button onClick={() => setModal(false)} className="flex-1 py-2.5 rounded bg-muted text-foreground text-sm font-sans font-medium hover:opacity-90 transition-opacity">Cancelar</button>
                <button onClick={salvar} className="flex-1 py-2.5 rounded bg-primary text-primary-foreground text-sm font-sans font-medium hover:opacity-90 transition-opacity">Salvar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
