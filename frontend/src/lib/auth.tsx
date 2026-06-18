import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { api } from "./api"

interface Usuario {
  id: string
  nome: string
  email: string
}

interface AuthContextType {
  user: Usuario | null
  token: string | null
  loading: boolean
  login: (email: string, senha: string) => Promise<void>
  register: (nome: string, email: string, senha: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedToken = localStorage.getItem("token")
    const savedUser = localStorage.getItem("user")
    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  async function login(email: string, senha: string) {
    const data = await api.post<{ usuario: Usuario; token: string }>("/auth/login", { email, senha })
    localStorage.setItem("token", data.token)
    localStorage.setItem("user", JSON.stringify(data.usuario))
    setToken(data.token)
    setUser(data.usuario)
  }

  async function register(nome: string, email: string, senha: string) {
    const data = await api.post<{ usuario: Usuario; token: string }>("/auth/register", { nome, email, senha })
    localStorage.setItem("token", data.token)
    localStorage.setItem("user", JSON.stringify(data.usuario))
    setToken(data.token)
    setUser(data.usuario)
  }

  function logout() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider")
  return ctx
}
