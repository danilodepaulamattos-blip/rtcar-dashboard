import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { CheckCircle } from 'lucide-react'

const ORIGENS = ['Facebook','Instagram','Google Meu Negócio','WebMotors','OLX','WhatsApp','Passante','Loja','Carteira de clientes']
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

export default function CadastrarLead({ vendedor }) {
  const [form, setForm] = useState({
    nome_cliente: '', telefone_cliente: '', email_cliente: '',
    origem: '', veiculo_interesse: '', veiculo_valor: '',
    veiculo_placa: '', mensagem_inicial: ''
  })
  const [loading, setLoading] = useState(false)
  const [sucesso, setSucesso] = useState(false)
  const [erro, setErro] = useState('')

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.nome_cliente || !form.telefone_cliente || !form.origem || !form.veiculo_interesse) {
      setErro('Preencha todos os campos obrigatórios.')
      return
    }
    setErro('')
    setLoading(true)
    const { error } = await supabase.from('leads').insert({
      id: `lead_${Date.now()}`,
      nome_cliente: form.nome_cliente,
      telefone_cliente: form.telefone_cliente,
      email_cliente: form.email_cliente || null,
      origem: form.origem,
      veiculo_interesse: form.veiculo_interesse,
      veiculo_valor: form.veiculo_valor ? parseFloat(form.veiculo_valor) : null,
      veiculo_placa: form.veiculo_placa || null,
      mensagem_inicial: form.mensagem_inicial || null,
      etapa: 'Pendente',
      status: 'Em aberto',
      vendedor_id: vendedor?.id,
      data_entrada: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    })
    setLoading(false)
    if (error) { setErro('Erro ao salvar. Tente novamente.'); return }
    setSucesso(true)
    setForm({ nome_cliente:'', telefone_cliente:'', email_cliente:'', origem:'', veiculo_interesse:'', veiculo_valor:'', veiculo_placa:'', mensagem_inicial:'' })
    setTimeout(() => setSucesso(false), 3000)
  }

  return (
    <div className="p-4 md:p-8 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-[#1e3a5f] mb-6">Novo Lead</h1>

      {sucesso && (
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-6">
          <CheckCircle size={20} />
          Lead cadastrado com sucesso!
        </div>
      )}

      {erro && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm">{erro}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
          <p className="font-semibold text-gray-700 text-sm uppercase tracking-wide">Dados do cliente</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome completo *</label>
            <input name="nome_cliente" value={form.nome_cliente} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              placeholder="Nome do cliente" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telefone *</label>
            <input name="telefone_cliente" value={form.telefone_cliente} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              placeholder="(47) 99999-9999" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input name="email_cliente" value={form.email_cliente} onChange={handleChange} type="email"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              placeholder="email@cliente.com (opcional)" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
          <p className="font-semibold text-gray-700 text-sm uppercase tracking-wide">Origem e veículo</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Origem do lead *</label>
            <select name="origem" value={form.origem} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-white">
              <option value="">Selecione a origem</option>
              {ORIGENS.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Veículo de interesse *</label>
            <input name="veiculo_interesse" value={form.veiculo_interesse} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              placeholder="Ex: Honda Civic 2023" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Valor do veículo</label>
            <input name="veiculo_valor" value={form.veiculo_valor} onChange={handleChange} type="number"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              placeholder="R$ 0,00 (opcional)" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Placa do veículo avaliado</label>
            <input name="veiculo_placa" value={form.veiculo_placa} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              placeholder="ABC-1234 (troca, opcional)" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-1">Observação</label>
          <textarea name="mensagem_inicial" value={form.mensagem_inicial} onChange={handleChange} rows={3}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] resize-none"
            placeholder="Mensagem do cliente ou observações..." />
        </div>

        <button type="submit" disabled={loading}
          className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition disabled:opacity-60">
          {loading ? 'Salvando...' : 'Salvar Lead'}
        </button>
      </form>
    </div>
  )
}
