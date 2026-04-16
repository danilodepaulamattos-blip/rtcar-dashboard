import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Car, Trophy, Clock } from 'lucide-react'

export default function TV() {
  const [dados, setDados] = useState({ vendas:[], leads:[], meta:null, vendedores:[] })
  const [hora, setHora] = useState(new Date())
  const mes = new Date().getMonth() + 1
  const ano = new Date().getFullYear()

  useEffect(() => {
    carregar()
    const timer = setInterval(() => setHora(new Date()), 1000)
    const channel = supabase.channel('tv-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, carregar)
      .subscribe()
    return () => { clearInterval(timer); supabase.removeChannel(channel) }
  }, [])

  async function carregar() {
    const inicio = new Date(ano, mes - 1, 1).toISOString()
    const fim = new Date(ano, mes, 0, 23, 59, 59).toISOString()
    const [{ data: vendas }, { data: leads }, { data: meta }, { data: vendedores }] = await Promise.all([
      supabase.from('leads').select('*, vendedores(nome)').eq('status','Ganho').gte('data_fechamento', inicio).lte('data_fechamento', fim).order('data_fechamento', { ascending: false }),
      supabase.from('leads').select('vendedor_id').gte('data_entrada', inicio).lte('data_entrada', fim),
      supabase.from('metas').select('*').eq('mes', mes).eq('ano', ano).single(),
      supabase.from('vendedores').select('id, nome').eq('ativo', true),
    ])
    setDados({ vendas: vendas||[], leads: leads||[], meta, vendedores: vendedores||[] })
  }

  const { vendas, leads, meta, vendedores } = dados
  const totalVendas = vendas.length
  const metaVendas = meta?.meta_vendas || 60
  const pct = Math.min(Math.round((totalVendas / metaVendas) * 100), 100)

  const rankingMap = {}
  vendas.forEach(v => { if (v.vendedor_id) rankingMap[v.vendedor_id] = (rankingMap[v.vendedor_id] || 0) + 1 })
  const ranking = vendedores
    .map(v => ({ ...v, vendas: rankingMap[v.id] || 0 }))
    .sort((a, b) => b.vendas - a.vendas)
    .slice(0, 4)

  const ultimasVendas = vendas.slice(0, 3)

  const medalhas = ['🥇','🥈','🥉','4']

  return (
    <div className="min-h-screen bg-[#0f172a] text-white p-6 flex flex-col" style={{ fontFamily: 'system-ui, sans-serif' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="bg-white rounded-full p-3">
            <Car className="text-[#1e3a5f]" size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold">RT Car</h1>
            <p className="text-gray-400">Dashboard de Vendas</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-4xl font-mono font-bold text-white">{hora.toLocaleTimeString('pt-BR')}</p>
          <p className="text-gray-400 text-sm">{hora.toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long' })}</p>
        </div>
      </div>

      {/* Conteúdo principal */}
      <div className="flex-1 grid md:grid-cols-2 gap-6">
        {/* Meta do mês */}
        <div className="bg-[#1e293b] rounded-2xl p-8 flex flex-col justify-center">
          <p className="text-gray-400 text-lg mb-2">Meta do mês</p>
          <div className="flex items-end gap-4 mb-6">
            <span className="text-8xl font-black text-white">{pct}%</span>
            <div className="pb-2">
              <p className="text-2xl font-bold text-green-400">{totalVendas} vendas</p>
              <p className="text-gray-400">de {metaVendas}</p>
            </div>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-6 overflow-hidden">
            <div
              className="h-6 rounded-full transition-all duration-1000"
              style={{
                width: `${pct}%`,
                background: pct >= 100 ? '#22c55e' : pct >= 70 ? '#3b82f6' : '#f59e0b'
              }}
            />
          </div>
          <p className="text-gray-400 mt-3 text-sm">
            {pct >= 100 ? '🎉 Meta atingida!' : `Faltam ${metaVendas - totalVendas} vendas`}
          </p>
        </div>

        {/* Ranking */}
        <div className="bg-[#1e293b] rounded-2xl p-8">
          <div className="flex items-center gap-2 mb-6">
            <Trophy className="text-yellow-400" size={24} />
            <h2 className="text-xl font-bold text-white">Ranking do mês</h2>
          </div>
          <div className="space-y-4">
            {ranking.map((v, i) => (
              <div key={v.id} className="flex items-center gap-4">
                <span className="text-2xl w-8">{medalhas[i]}</span>
                <div className="w-12 h-12 rounded-full bg-[#1e3a5f] flex items-center justify-center text-xl font-bold flex-shrink-0">
                  {v.nome?.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-lg font-semibold">{v.nome}</p>
                  <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${ranking[0].vendas > 0 ? (v.vendas/ranking[0].vendas)*100 : 0}%` }} />
                  </div>
                </div>
                <span className="text-2xl font-black text-blue-400">{v.vendas}</span>
              </div>
            ))}
            {ranking.length === 0 && (
              <p className="text-gray-500 text-center py-4">Nenhuma venda registrada ainda</p>
            )}
          </div>
        </div>
      </div>

      {/* Últimas vendas */}
      {ultimasVendas.length > 0 && (
        <div className="mt-6 bg-[#1e293b] rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="text-green-400" size={18} />
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Últimas vendas</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {ultimasVendas.map(v => (
              <div key={v.id} className="bg-[#0f172a] rounded-xl p-4">
                <p className="font-semibold text-white">{v.nome_cliente}</p>
                <p className="text-gray-400 text-sm">{v.veiculo_interesse}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-green-400 font-bold text-sm">
                    {v.veiculo_valor ? `R$${Number(v.veiculo_valor).toLocaleString('pt-BR')}` : ''}
                  </span>
                  <span className="text-gray-500 text-xs">{v.vendedores?.nome}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
