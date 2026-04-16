import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function DashboardMarketing() {
  const [leads, setLeads] = useState([])
  const [vendas, setVendas] = useState([])
  const [loading, setLoading] = useState(true)
  const mes = new Date().getMonth() + 1
  const ano = new Date().getFullYear()

  useEffect(() => { carregar() }, [])

  async function carregar() {
    const inicio = new Date(ano, mes - 1, 1).toISOString()
    const fim = new Date(ano, mes, 0, 23, 59, 59).toISOString()
    const [{ data: l }, { data: v }] = await Promise.all([
      supabase.from('leads').select('origem, status').gte('data_entrada', inicio).lte('data_entrada', fim),
      supabase.from('leads').select('origem, veiculo_valor').eq('status','Ganho').gte('data_fechamento', inicio).lte('data_fechamento', fim),
    ])
    setLeads(l || [])
    setVendas(v || [])
    setLoading(false)
  }

  const totalLeads = leads.length
  const totalVendas = vendas.length
  const taxaConv = totalLeads > 0 ? Math.round((totalVendas / totalLeads) * 100) : 0

  const leadsPorOrigem = {}
  leads.forEach(l => { if (l.origem) leadsPorOrigem[l.origem] = (leadsPorOrigem[l.origem] || 0) + 1 })
  const vendasPorOrigem = {}
  vendas.forEach(v => { if (v.origem) vendasPorOrigem[v.origem] = (vendasPorOrigem[v.origem] || 0) + 1 })

  const origens = [...new Set([...Object.keys(leadsPorOrigem), ...Object.keys(vendasPorOrigem)])]
  const maxLeads = Math.max(...Object.values(leadsPorOrigem), 1)
  const maxVendas = Math.max(...Object.values(vendasPorOrigem), 1)

  if (loading) return <div className="p-8 text-center text-gray-500">Carregando...</div>

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-2xl font-bold text-[#1e3a5f] mb-6">Marketing</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total de leads', value: totalLeads },
          { label: 'Vendas online', value: totalVendas },
          { label: 'Taxa de conversão', value: `${taxaConv}%` },
          { label: 'Canais ativos', value: origens.length },
        ].map(c => (
          <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500 mb-2">{c.label}</p>
            <p className="text-2xl font-bold text-gray-800">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Leads por plataforma</h2>
          <div className="space-y-3">
            {Object.entries(leadsPorOrigem).sort((a,b) => b[1]-a[1]).map(([origem, count]) => (
              <div key={origem} className="flex items-center gap-3 text-sm">
                <span className="w-32 text-gray-600 truncate">{origem}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(count/maxLeads)*100}%` }} />
                </div>
                <span className="font-medium w-6 text-right">{count}</span>
              </div>
            ))}
            {Object.keys(leadsPorOrigem).length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhum dado ainda</p>}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Vendas por canal</h2>
          <div className="space-y-3">
            {Object.entries(vendasPorOrigem).sort((a,b) => b[1]-a[1]).map(([origem, count]) => (
              <div key={origem} className="flex items-center gap-3 text-sm">
                <span className="w-32 text-gray-600 truncate">{origem}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(count/maxVendas)*100}%` }} />
                </div>
                <span className="font-medium w-6 text-right">{count}</span>
              </div>
            ))}
            {Object.keys(vendasPorOrigem).length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma venda ainda</p>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-4 text-gray-600 font-semibold">Plataforma</th>
              <th className="text-center p-4 text-gray-600 font-semibold">Leads</th>
              <th className="text-center p-4 text-gray-600 font-semibold">Vendas</th>
              <th className="text-center p-4 text-gray-600 font-semibold">Conversão</th>
            </tr>
          </thead>
          <tbody>
            {origens.map((origem, i) => {
              const l = leadsPorOrigem[origem] || 0
              const v = vendasPorOrigem[origem] || 0
              const conv = l > 0 ? Math.round((v/l)*100) : 0
              return (
                <tr key={origem} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="p-4 text-gray-800">{origem}</td>
                  <td className="p-4 text-center text-gray-600">{l}</td>
                  <td className="p-4 text-center text-gray-600">{v}</td>
                  <td className="p-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${conv >= 10 ? 'bg-green-100 text-green-700' : conv >= 5 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>
                      {conv}%
                    </span>
                  </td>
                </tr>
              )
            })}
            {origens.length === 0 && (
              <tr><td colSpan={4} className="p-8 text-center text-gray-400">Nenhum dado ainda</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
