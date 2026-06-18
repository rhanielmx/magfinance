import { useEffect } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { Sidebar } from "./Sidebar"
import { Header } from "./Header"
import { useAuth } from "../lib/auth"

const titles: Record<string, string> = {
  "/": "Dashboard",
  "/contas-fixas": "Contas Fixas",
  "/transacoes": "Transações",
  "/parcelamentos": "Parcelamentos",
  "/planejamento": "Planejamento Mensal",
  "/categorias": "Categorias",
}

export function Layout() {
  const location = useLocation()
  const { user } = useAuth()
  const title = titles[location.pathname] ?? "MagFinance"

  useEffect(() => {
    document.title = `Finanças Pessoais | ${user?.nome ?? title}`
  }, [title, user])

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header title={title} />
        <main className="flex-1 p-8 pt-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
