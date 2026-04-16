import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { TrendingUp, Car, DollarSign, Users, Target } from 'lucide-react'

function MetricCard({ label, value, sub, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <div className={`p-2 rounded-lg ${color}`}><Icon size={18} /></div>
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function DashboardGeral({ vendedor }) {
  const [dados, setDados] = useState({ vendas:[], leads:[], meta: null, vendedores:[] })
  const [loading, setLoading] = useState(true)
  const isGerente = vendedor?.role === 'gerente' || vendedor?.email === 'danilo@rtcar.com.br'
  const mes = new Date().getMonth() + 1
  const ano = new Date().getFullYear()

  useEffect(() => { carregar() }, [vendedor])

  async function carregar() {
    const inicio = new Date(ano, mes - 1, 1).toISOString()
    const fim = new Date(ano, mes, 0, 23, 59, 59).toISOString()

    const [{ data: vendas }, { data: leads }, { data: meta }, { data: vendedores }] = await Promise.all([
      supabase.from('leads').select('*').eq('status','Ganho').gte('data_fechamento', inicio).lte('data_fechamento', fim),
      supabase.from('leads').select('*').gte('data_entrada', inicio).lte('data_entrada', fim),
      supabase.from('metas').select('*').eq('mes', mes).eq('ano', ano).single(),
      supabase.from('vendedores').select('id, nome, email').eq('ativo', true),
    ])
    setDados({ vendas: vendas||[], leads: leads||[], meta, vendedores: vendedores||[] })
    setLoading(false)
  }

  const { vendas, leads, meta, vendedores } = dados
  const totalVendas = vendas.length
  const faturamento = vendas.reduce((s, v) => s + (v.veiculo_valor || 0), 0)
  const ticketMedio = totalVendas > 0 ? faturamento / totalVendas : 0
  const metaVendas = meta?.meta_vendas || 60
  const pctMeta = Math.min(Math.round((totalVendas / metaVendas) * 100), 100)

  const rankingMap = {}
  vendas.forEach(v => {
    if (!v.vendedor_id) return
    rankingMap[v.vendedor_id] = (rankingMap[v.vendedor_id] || 0) + 1
  })
  const ranking = vendedores.map(v => ({ ...v, vendas: rankingMap[v.id] || 0, receita: vendas.filter(vd => vd.vendedor_id === v.id).reduce((s, vd) => s + (vd.veiculo_valor || 0), 0) }))
    .sort((a, b) => b.vendas - a.vendas)

  const origens = {}
  leads.forEach(l => { if (l.origem) origens[l.origem] = (origens[l.origem] || 0) + 1 })
  const origensArr = Object.entries(origens).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const maxOrigem = Math.max(...origensArr.map(o => o[1]), 1)

  const modelos = {}
  vendas.forEach(v => { if (v.veiculo_interesse) modelos[v.veiculo_interesse] = (modelos[v.veiculo_interesse] || 0) + 1 })
  const modelosArr = Object.entries(modelos).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const maxModelo = Math.max(...modelosArr.map(m => m[1]), 1)

  if (loading) return <div className="p-8 text-center text-gray-500">Carregando...</div>

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Visão Geral</h1>
          <p className="text-gray-500 text-sm">{isGerente ? 'Dashboard completo' : `Olá, ${vendedor?.nome}`}</p>
        </div>
        <span className="text-sm text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
          {new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <MetricCard label="Vendas no mês" value={totalVendas} sub={`Meta: ${metaVendas}`} icon={Car} color="bg-blue-50 text-blue-600" />
        <MetricCard label="Meta" value={`${pctMeta}%`} sub={`${totalVendas} de ${metaVendas}`} icon={Target} color="bg-green-50 text-green-600" />
        <MetricCard label="Ticket médio" value={`R$${Math.round(ticketMedio/1000)}k`} icon={TrendingUp} color="bg-purple-50 text-purple-600" />
        <MetricCard label="Faturamento" value={`R$${(faturamento/1000).toFixed(0)}k`} icon={DollarSign} color="bg-orange-50 text-orange-600" />
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-6">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>{totalVendas} vendas realizadas</span>
          <span>Meta: {metaVendas}</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3">
          <div className="bg-[#1e3a5f] h-3 rounded-full transition-all" style={{ width: `${pctMeta}%` }} />
        </div>
        <p className="text-xs text-gray-400 mt-2">Faltam {Math.max(metaVendas - totalVendas, 0)} vendas para atingir a meta</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2"><Users size={18} /> Ranking de vendedores</h2>
          <div className="space-y-3">
            {ranking.slice(0, 5).map((v, i) => (
              <div key={v.id} className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-4">{i + 1}</span>
                <div className="w-8 h-8 rounded-full bg-[#1e3a5f] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {v.nome?.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{v.nome}</p>
                  <p className="text-xs text-gray-400">R${(v.receita/1000).toFixed(0)}k</p>
                </div>
                <span className="text-sm font-bold text-[#1e3a5f]">{v.vendas} vendas</span>
              </div>
            ))}
            {ranking.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma venda registrada ainda</p>}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Leads por origem</h2>
          <div className="space-y-3">
            {origensArr.map(([origem, count]) => (
              <div key={origem} className="flex items-center gap-3 text-sm">
                <span className="w-28 text-gray-600 truncate">{origem}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-[#1e3a5f] h-2 rounded-full" style={{ width: `${(count/maxOrigem)*100}%` }} />
                </div>
                <span className="font-medium text-gray-800 w-6 text-right">{count}</span>
              </div>
            ))}
            {origensArr.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhum lead ainda</p>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-semibold text-gray-700 mb-4">Modelos mais vendidos</h2>
        <div className="space-y-3">
          {modelosArr.map(([modelo, count]) => (
            <div key={modelo} className="flex items-center gap-3 text-sm">
              <span className="w-40 text-gray-600 truncate">{modelo}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(count/maxModelo)*100}%` }} />
              </div>
              <span className="font-medium text-gray-800 w-6 text-right">{count}</span>
            </div>
          ))}
          {modelosArr.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma venda registrada ainda</p>}
        </div>
      </div>
    </div>
  )
}
