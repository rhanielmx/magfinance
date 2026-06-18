import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider, useAuth } from "./lib/auth"
import { Layout } from "./components/Layout"
import { LoginPage } from "./pages/Login"
import { DashboardPage } from "./pages/Dashboard"
import { ContasFixasPage } from "./pages/ContasFixas"
import { TransacoesPage } from "./pages/Transacoes"
import { ParcelamentosPage } from "./pages/Parcelamentos"
import { PlanejamentoPage } from "./pages/Planejamento"
import { CategoriasPage } from "./pages/Categorias"
import type { ReactNode } from "react"

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function PublicRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to="/" replace />
  return <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/contas-fixas" element={<ContasFixasPage />} />
        <Route path="/transacoes" element={<TransacoesPage />} />
        <Route path="/parcelamentos" element={<ParcelamentosPage />} />
        <Route path="/planejamento" element={<PlanejamentoPage />} />
        <Route path="/categorias" element={<CategoriasPage />} />
      </Route>
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
