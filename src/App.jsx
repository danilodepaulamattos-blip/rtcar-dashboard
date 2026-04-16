import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import Layout from './components/Layout'
import DashboardGeral from './pages/DashboardGeral'
import DashboardMarketing from './pages/DashboardMarketing'
import DashboardVendedor from './pages/DashboardVendedor'
import CadastrarLead from './pages/CadastrarLead'
import MeusLeads from './pages/MeusLeads'
import CadastrarVenda from './pages/CadastrarVenda'
import TV from './pages/TV'

function ProtectedRoute({ children, session }) {
  if (!session) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const [session, setSession] = useState(undefined)
  const [vendedor, setVendedor] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) loadVendedor(session.user.id)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setSession(session)
      if (session) loadVendedor(session.user.id)
      else setVendedor(null)
    })
    return () => subscription.unsubscribe()
  }, [])

  async function loadVendedor(uid) {
    const { data } = await supabase.from('vendedores').select('*').eq('id', uid).single()
    setVendedor(data)
  }

  if (session === undefined) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-gray-500">Carregando...</div>
    </div>
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={session ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/tv" element={<TV />} />
        <Route path="/" element={
          <ProtectedRoute session={session}>
            <Layout vendedor={vendedor} />
          </ProtectedRoute>
        }>
          <Route index element={<DashboardGeral vendedor={vendedor} />} />
          <Route path="marketing" element={<DashboardMarketing />} />
          <Route path="vendedores" element={<DashboardVendedor />} />
          <Route path="cadastrar-lead" element={<CadastrarLead vendedor={vendedor} />} />
          <Route path="meus-leads" element={<MeusLeads vendedor={vendedor} />} />
          <Route path="cadastrar-venda" element={<CadastrarVenda vendedor={vendedor} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
