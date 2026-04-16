import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Search, X } from 'lucide-react'

const ETAPAS = ['Pendente','Em Atendimento','Agendado','Visita','Proposta','Ganho','Perdido']
const etapaCores = {
  'Pendente':'bg-gray-100 text-gray-700',
  'Em Atendimento':'bg-blue-100 text-blue-700',
  'Agendado':'bg-purple-100 text-purple-700',
  'Visita':'bg-orange-100 text-orange-700',
  'Proposta':'bg-yellow-100 text-yellow-700',
  'Ganho':'bg-green-100 text-green-700',
  'Perdido':'bg-red-100 text-red-700',
}

export default function MeusLeads({ vendedor }) {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [leadSel, setLeadSel] = useState(null)
  const [formEdit, setFormEdit] = useState({})
  const [salvando, setSalvando] = useState(false)
  const isGerente = vendedor?.role === 'gerente' || vendedor?.email === 'danilo@rtcar.com.br'

  useEffect(() => { if (vendedor) carregar() }, [vendedor])

  async function carregar() {
    setLoading(true)
    let q = supabase.from('leads').select('*, vendedores(nome)').order('data_entrada', { ascending: false })
    if (!isGerente) q = q.eq('vendedor_id', vendedor.id)
    const { data } = await q
    setLeads(data || [])
    setLoading(false)
  }

  function abrirLead(lead) {
    setLeadSel(lead)
    setFormEdit({ etapa: lead.etapa, mensagem_inicial: lead.mensagem_inicial || '', veiculo_valor: lead.veiculo_valor || '', data_fechamento: lead.data_fechamento || '' })
  }

  async function salvarEdicao() {
    setSalvando(true)
    const updates = {
      etapa: formEdit.etapa,
      mensagem_inicial: formEdit.mensagem_inicial,
      atualizado_em: new Date().toISOString(),
    }
    if (formEdit.etapa === 'Ganho') {
      updates.status = 'Ganho'
      updates.data_fechamento = formEdit.data_fechamento || new Date().toISOString()
      if (formEdit.veiculo_valor) updates.veiculo_valor = parseFloat(formEdit.veiculo_valor)
    }
    await supabase.from('leads').update(updates).eq('id', leadSel.id)
    setSalvando(false)
    setLeadSel(null)
    carregar()
  }

  const leadsFiltrados = leads.filter(l =>
    l.nome_cliente?.toLowerCase().includes(busca.toLowerCase()) ||
    l.veiculo_interesse?.toLowerCase().includes(busca.toLowerCase()) ||
    l.origem?.toLowerCase().includes(busca.toLowerCase())
  )

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">{isGerente ? 'Todos os Leads' : 'Meus Leads'}</h1>
        <span className="bg-[#1e3a5f] text-white text-sm px-3 py-1 rounded-full">{leads.length}</span>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-3 text-gray-400" size={18} />
        <input value={busca} onChange={e => setBusca(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-white"
          placeholder="Buscar por nome, veículo ou origem..." />
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Carregando...</div>
      ) : (
        <div className="space-y-3">
          {leadsFiltrados.map(lead => (
            <div key={lead.id} onClick={() => abrirLead(lead)}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-gray-800">{lead.nome_cliente}</p>
                  <p className="text-sm text-gray-500">{lead.veiculo_interesse}</p>
                  {isGerente && <p className="text-xs text-gray-400 mt-1">{lead.vendedores?.nome}</p>}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${etapaCores[lead.etapa] || 'bg-gray-100 text-gray-700'}`}>
                  {lead.etapa}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                <span>{lead.origem}</span>
                {lead.veiculo_valor && <span>R$ {Number(lead.veiculo_valor).toLocaleString('pt-BR')}</span>}
                <span>{lead.data_entrada ? new Date(lead.data_entrada).toLocaleDateString('pt-BR') : ''}</span>
              </div>
            </div>
          ))}
          {leadsFiltrados.length === 0 && <p className="text-center text-gray-400 py-12">Nenhum lead encontrado.</p>}
        </div>
      )}

      {leadSel && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1e3a5f]">{leadSel.nome_cliente}</h2>
              <button onClick={() => setLeadSel(null)}><X size={20} className="text-gray-500" /></button>
            </div>
            <p className="text-sm text-gray-500">{leadSel.veiculo_interesse} · {leadSel.origem}</p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Etapa</label>
              <select value={formEdit.etapa} onChange={e => setFormEdit(f => ({ ...f, etapa: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]">
                {ETAPAS.map(et => <option key={et} value={et}>{et}</option>)}
              </select>
            </div>
            {formEdit.etapa === 'Ganho' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Valor final da venda</label>
                  <input type="number" value={formEdit.veiculo_valor} onChange={e => setFormEdit(f => ({ ...f, veiculo_valor: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
                    placeholder="R$ 0,00" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data de fechamento</label>
                  <input type="date" value={formEdit.data_fechamento?.split('T')[0]} onChange={e => setFormEdit(f => ({ ...f, data_fechamento: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]" />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Observação</label>
              <textarea value={formEdit.mensagem_inicial} onChange={e => setFormEdit(f => ({ ...f, mensagem_inicial: e.target.value }))} rows={3}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] resize-none"
                placeholder="Observações sobre este atendimento..." />
            </div>
            <button onClick={salvarEdicao} disabled={salvando}
              className="w-full bg-[#1e3a5f] text-white py-3 rounded-xl font-semibold hover:bg-[#2a4f80] transition disabled:opacity-60">
              {salvando ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
