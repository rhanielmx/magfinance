import { useEffect, useState } from "react"
import { api } from "../lib/api"

interface Categoria {
  id: string
  nome: string
  tipoPadrao: "entrada" | "saida"
  cor: string
  icone: string
}

const vazia = { nome: "", tipoPadrao: "saida" as "entrada" | "saida", cor: "#d4916e", icone: "" }

export function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [modal, setModal] = useState(false)
  const [editando, setEditando] = useState<string | null>(null)
  const [form, setForm] = useState(vazia)
  const [erro, setErro] = useState("")

  useEffect(() => {
    api.get<Categoria[]>("/categorias").then(setCategorias).catch(() => {})
  }, [])

  function abrirCriar() {
    setEditando(null)
    setForm(vazia)
    setErro("")
    setModal(true)
  }

  function abrirEditar(c: Categoria) {
    setEditando(c.id)
    setForm({ nome: c.nome, tipoPadrao: c.tipoPadrao, cor: c.cor, icone: c.icone })
    setErro("")
    setModal(true)
  }

  async function salvar() {
    setErro("")
    try {
      if (editando) {
        const atualizada = await api.put<Categoria>(`/categorias/${editando}`, form)
        setCategorias((prev) => prev.map((c) => (c.id === editando ? atualizada : c)))
      } else {
        const criada = await api.post<Categoria>("/categorias", form)
        setCategorias((prev) => [...prev, criada])
      }
      setModal(false)
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro")
    }
  }

  async function deletar(id: string) {
    if (!confirm("Excluir esta categoria?")) return
    await api.delete(`/categorias/${id}`)
    setCategorias((prev) => prev.filter((c) => c.id !== id))
  }

  const entradas = categorias.filter((c) => c.tipoPadrao === "entrada")
  const saidas = categorias.filter((c) => c.tipoPadrao === "saida")

  function renderGrupo(titulo: string, cores: string, items: Categoria[]) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 pb-2">
          <div className={`w-1 h-4 rounded ${cores}`} />
          <h3 className="font-serif text-base text-foreground">{titulo}</h3>
        </div>
        {items.map((c) => (
          <div key={c.id} className="flex items-center gap-2.5 bg-card rounded px-3 py-2.5 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => abrirEditar(c)}>
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.cor }} />
            <span className="text-sm text-card-foreground font-sans flex-1">{c.nome}</span>
            <button onClick={(e) => { e.stopPropagation(); deletar(c.id) }} className="text-xs text-muted-foreground hover:text-destructive font-sans">Excluir</button>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button onClick={abrirCriar} className="px-5 py-2.5 rounded bg-primary text-primary-foreground text-sm font-sans font-medium hover:opacity-90 transition-opacity">
          + Nova Categoria
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {renderGrupo("Entradas", "bg-success-foreground", entradas)}
        {renderGrupo("Saídas", "bg-primary", saidas)}
      </div>

      {categorias.length === 0 && (
        <p className="text-sm text-muted-foreground font-sans text-center py-8">Nenhuma categoria cadastrada.</p>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setModal(false)}>
          <div className="bg-card rounded p-6 w-full max-w-md mx-4 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-lg text-card-foreground mb-4">{editando ? "Editar" : "Nova"} Categoria</h3>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Nome</label>
                <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Ex: Alimentação, Transporte" className="w-full px-3 py-2.5 rounded bg-background border border-border text-sm text-foreground font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Tipo</label>
                <div className="flex gap-2">
                  <button onClick={() => setForm({ ...form, tipoPadrao: "saida" })} className={`flex-1 py-2 rounded text-sm font-sans ${form.tipoPadrao === "saida" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>Saída</button>
                  <button onClick={() => setForm({ ...form, tipoPadrao: "entrada" })} className={`flex-1 py-2 rounded text-sm font-sans ${form.tipoPadrao === "entrada" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>Entrada</button>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-muted-foreground font-sans tracking-wider uppercase">Cor</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={form.cor} onChange={(e) => setForm({ ...form, cor: e.target.value })} className="w-10 h-10 rounded cursor-pointer border border-border" />
                  <span className="text-xs text-muted-foreground font-sans">{form.cor}</span>
                </div>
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
