import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Car, LayoutDashboard, TrendingUp, Users, PlusCircle, List, LogOut, DollarSign } from 'lucide-react'

export default function Layout({ vendedor }) {
  const navigate = useNavigate()
  const isGerente = vendedor?.role === 'gerente' || vendedor?.email === 'danilo@rtcar.com.br'

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const navGerente = [
    { to: '/', icon: LayoutDashboard, label: 'Visão Geral' },
    { to: '/marketing', icon: TrendingUp, label: 'Marketing' },
    { to: '/vendedores', icon: Users, label: 'Vendedores' },
    { to: '/cadastrar-venda', icon: DollarSign, label: 'Cadastrar Venda' },
    { to: '/meus-leads', icon: List, label: 'Todos os Leads' },
  ]

  const navVendedor = [
    { to: '/', icon: LayoutDashboard, label: 'Meu Desempenho' },
    { to: '/cadastrar-lead', icon: PlusCircle, label: 'Novo Lead' },
    { to: '/meus-leads', icon: List, label: 'Meus Leads' },
  ]

  const nav = isGerente ? navGerente : navVendedor

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
      isActive ? 'bg-white text-[#1e3a5f]' : 'text-white/80 hover:bg-white/10'
    }`

  const mobileLinkClass = ({ isActive }) =>
    `flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition ${
      isActive ? 'text-[#1e3a5f]' : 'text-gray-500'
    }`

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex w-64 bg-[#1e3a5f] flex-col fixed h-full z-10">
        <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
          <div className="bg-white rounded-full p-2">
            <Car className="text-[#1e3a5f]" size={20} />
          </div>
          <div>
            <p className="text-white font-bold text-lg">RT Car</p>
            <p className="text-white/60 text-xs">{vendedor?.nome || 'Carregando...'}</p>
          </div>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'} className={linkClass}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-white/80 hover:bg-white/10 rounded-xl text-sm transition"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>

      {/* Conteúdo principal */}
      <main className="flex-1 md:ml-64 pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Menu inferior mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-10 flex justify-around py-1">
        {nav.slice(0, 4).map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'} className={mobileLinkClass}>
            <Icon size={22} />
            <span>{label.split(' ')[0]}</span>
          </NavLink>
        ))}
        <button onClick={handleLogout} className="flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium text-gray-500">
          <LogOut size={22} />
          <span>Sair</span>
        </button>
      </nav>
    </div>
  )
}
