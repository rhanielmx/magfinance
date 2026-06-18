import { useState } from "react"
import { useAuth } from "../lib/auth"

export function LoginPage() {
  const { login, register } = useAuth()
  const [modo, setModo] = useState<"login" | "register">("login")
  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [erro, setErro] = useState("")
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro("")
    setCarregando(true)
    try {
      if (modo === "login") {
        await login(email, senha)
      } else {
        await register(nome, email, senha)
      }
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro desconhecido")
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="w-full max-w-sm">
        <h1 className="font-serif text-3xl text-foreground text-center mb-2">magfinance</h1>
        <p className="text-sm text-muted-foreground text-center mb-8 font-sans">
          {modo === "login" ? "Entre para continuar" : "Crie sua conta"}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {modo === "register" && (
            <input
              type="text"
              placeholder="Nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
              className="w-full px-4 py-3 rounded bg-card border border-border text-foreground text-sm font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 rounded bg-card border border-border text-foreground text-sm font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            minLength={6}
            className="w-full px-4 py-3 rounded bg-card border border-border text-foreground text-sm font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />

          {erro && <p className="text-sm text-destructive font-sans">{erro}</p>}

          <button
            type="submit"
            disabled={carregando}
            className="w-full py-3 rounded bg-primary text-primary-foreground font-sans text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {carregando ? "Aguarde..." : modo === "login" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <p className="text-sm text-muted-foreground text-center mt-6 font-sans">
          {modo === "login" ? (
            <>Não tem conta?{" "}<button onClick={() => { setModo("register"); setErro("") }} className="text-primary hover:underline">Cadastre-se</button></>
          ) : (
            <>Já tem conta?{" "}<button onClick={() => { setModo("login"); setErro("") }} className="text-primary hover:underline">Entrar</button></>
          )}
        </p>
      </div>
    </div>
  )
}
