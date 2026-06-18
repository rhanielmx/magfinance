import { NavLink } from "react-router-dom"
import { useAuth } from "../lib/auth"

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/contas-fixas", label: "Contas Fixas" },
  { to: "/transacoes", label: "Transações" },
  { to: "/parcelamentos", label: "Parcelamentos" },
  { to: "/planejamento", label: "Planejamento" },
  { to: "/categorias", label: "Categorias" },
]

export function Sidebar() {
  const { user, logout } = useAuth()

  return (
    <aside className="w-56 h-screen bg-sidebar flex flex-col p-5 gap-2 shrink-0">
      <h1 className="font-serif text-2xl text-foreground mb-6">magfinance</h1>
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `px-3 py-2.5 rounded text-sm font-sans transition-colors ${
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-sidebar-foreground hover:text-foreground"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-3 pt-4 border-t border-border">
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs text-primary-foreground font-medium">
          {user?.nome.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{user?.nome}</p>
          <button onClick={logout} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            Sair
          </button>
        </div>
      </div>
    </aside>
  )
}
