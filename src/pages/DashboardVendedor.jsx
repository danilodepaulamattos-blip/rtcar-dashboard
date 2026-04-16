import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const etapaCores = {
  'Pendente':'bg-gray-100 text-gray-700',
  'Em Atendimento':'bg-blue-100 text-blue-700',
  'Agendado':'bg-purple-100 text-purple-700',
  'Visita':'bg-orange-100 text-orange-700',
  'Proposta':'bg-yellow-100 text-yellow-700',
  'Ganho':'bg-green-100 text-green-700',
  'Perdido':'bg-red-100 text-red-700',
}

export default function DashboardVendedor() {
  const [vendedores, setVendedores] = useState([])
  const [sel, setSel] = useState(null)
  const [leads, setLeads] = useState([])
  const [vendas, setVendas] = useState([])
  const [loading, setLoading] = useState(false)
  const mes = new Date().getMonth() + 1
  const ano = new Date().getFullYear()

  useEffect(() => {
    supabase.from('vendedores').select('*').eq('ativo', true).then(({ data }) => {
      setVendedores(data || [])
      if (data && data.length > 0) selecionar(data[0])
    })
  }, [])

  async function selecionar(v) {
    setSel(v)
    setLoading(true)
    const inicio = new Date(ano, mes - 1, 1).toISOString()
    const fim = new Date(ano, mes, 0, 23, 59, 59).toISOString()
    const [{ data: l }, { data: vv }] = await Promise.all([
      supabase.from('leads').select('*').eq('vendedor_id', v.id).gte('data_entrada', inicio).lte('data_entrada', fim),
      supabase.from('leads').select('*').eq('vendedor_id', v.id).eq('status','Ganho').gte('data_fechamento', inicio).lte('data_fechamento', fim),
    ])
    setLeads(l || [])
    setVendas(vv || [])
    setLoading(false)
  }

  const totalLeads = leads.length
  const propostas = leads.filter(l => ['Proposta','Ganho'].includes(l.etapa)).length
  const totalVendas = vendas.length
  const receita = vendas.reduce((s, v) => s + (v.veiculo_valor || 0), 0)

  const origens = {}
  leads.forEach(l => { if (l.origem) origens[l.origem] = (origens[l.origem] || 0) + 1 })
  const origensArr = Object.entries(origens).sort((a,b) => b[1]-a[1])
  const maxOrigem = Math.max(...origensArr.map(o => o[1]), 1)

  const funil = [
    { label: 'Leads', v: totalLeads, color: 'bg-blue-200' },
    { label: 'Visitas', v: leads.filter(l => ['Visita','Proposta','Ganho'].includes(l.etapa)).length, color: 'bg-blue-400' },
    { label: 'Propostas', v: propostas, color: 'bg-blue-600' },
    { label: 'Vendas', v: totalVendas, color: 'bg-[#1e3a5f]' },
  ]
  const maxFunil = Math.max(totalLeads, 1)

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-2xl font-bold text-[#1e3a5f] mb-6">Por Vendedor</h1>

      <div className="flex gap-3 flex-wrap mb-6">
        {vendedores.map(v => (
          <button key={v.id} onClick={() => selecionar(v)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition ${sel?.id === v.id ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]' : 'bg-white text-gray-700 border-gray-200 hover:border-[#1e3a5f]'}`}>
            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
              {v.nome?.charAt(0)}
            </div>
            {v.nome}
          </button>
        ))}
      </div>

      {loading ? <div className="text-center py-12 text-gray-500">Carregando...</div> : sel && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Leads recebidos', value: totalLeads },
              { label: 'Propostas', value: propostas },
              { label: 'Vendas', value: totalVendas },
              { label: 'Receita', value: `R$${(receita/1000).toFixed(0)}k` },
            ].map(c => (
              <div key={c.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <p className="text-xs text-gray-500 mb-1">{c.label}</p>
                <p className="text-2xl font-bold text-gray-800">{c.value}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-700 mb-4">Funil individual</h2>
              <div className="space-y-3">
                {funil.map(f => (
                  <div key={f.label} className="flex items-center gap-3 text-sm">
                    <span className="w-20 text-gray-600">{f.label}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div className={`${f.color} h-2 rounded-full`} style={{ width: `${(f.v/maxFunil)*100}%` }} />
                    </div>
                    <span className="font-medium w-6 text-right">{f.v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-700 mb-4">Leads por plataforma</h2>
              <div className="space-y-3">
                {origensArr.map(([origem, count]) => (
                  <div key={origem} className="flex items-center gap-3 text-sm">
                    <span className="w-28 text-gray-600 truncate">{origem}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div className="bg-[#1e3a5f] h-2 rounded-full" style={{ width: `${(count/maxOrigem)*100}%` }} />
                    </div>
                    <span className="font-medium w-6 text-right">{count}</span>
                  </div>
                ))}
                {origensArr.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhum lead ainda</p>}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-700">Carros vendidos</h2>
            </div>
            {vendas.length === 0 ? (
              <p className="text-center text-gray-400 py-8">Nenhuma venda registrada este mês</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-3 text-gray-600 font-medium">Modelo</th>
                    <th className="text-left p-3 text-gray-600 font-medium hidden md:table-cell">Canal</th>
                    <th className="text-right p-3 text-gray-600 font-medium">Valor</th>
                    <th className="text-right p-3 text-gray-600 font-medium hidden md:table-cell">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {vendas.map((v, i) => (
                    <tr key={v.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="p-3 text-gray-800 font-medium">{v.veiculo_interesse}</td>
                      <td className="p-3 hidden md:table-cell">
                        <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs">{v.origem || '-'}</span>
                      </td>
                      <td className="p-3 text-right font-medium text-green-700">
                        {v.veiculo_valor ? `R$${Number(v.veiculo_valor).toLocaleString('pt-BR')}` : '-'}
                      </td>
                      <td className="p-3 text-right text-gray-400 hidden md:table-cell">
                        {v.data_fechamento ? new Date(v.data_fechamento).toLocaleDateString('pt-BR') : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  )
}
