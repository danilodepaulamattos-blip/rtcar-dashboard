import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { CheckCircle } from 'lucide-react'

const ORIGENS = ['Facebook','Instagram','Google Meu Negócio','WebMotors','OLX','WhatsApp','Passante','Loja','Carteira de clientes']

export default function CadastrarVenda({ vendedor }) {
  const [vendedores, setVendedores] = useState([])
  const [form, setForm] = useState({ vendedor_id:'', nome_cliente:'', veiculo_interesse:'', veiculo_valor:'', origem:'', data_fechamento:'', mensagem_inicial:'' })
  const [loading, setLoading] = useState(false)
  const [sucesso, setSucesso] = useState(false)
  const [erro, setErro] = useState('')
  const isGerente = vendedor?.role === 'gerente' || vendedor?.email === 'danilo@rtcar.com.br'

  useEffect(() => {
    supabase.from('vendedores').select('id, nome').eq('ativo', true).then(({ data }) => setVendedores(data || []))
  }, [])

  if (!isGerente) return <div className="p-8 text-center text-gray-500">Acesso restrito ao gerente.</div>

  function handleChange(e) { setForm(f => ({ ...f, [e.target.name]: e.target.value })) }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.vendedor_id || !form.nome_cliente || !form.veiculo_interesse || !form.veiculo_valor) {
      setErro('Preencha todos os campos obrigatórios.')
      return
    }
    setErro('')
    setLoading(true)
    const { error } = await supabase.from('leads').insert({
      id: `venda_${Date.now()}`,
      nome_cliente: form.nome_cliente,
      veiculo_interesse: form.veiculo_interesse,
      veiculo_valor: parseFloat(form.veiculo_valor),
      origem: form.origem || null,
      mensagem_inicial: form.mensagem_inicial || null,
      etapa: 'Sucesso',
      status: 'Ganho',
      vendedor_id: form.vendedor_id,
      data_entrada: new Date().toISOString(),
      data_fechamento: form.data_fechamento ? new Date(form.data_fechamento).toISOString() : new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    })
    setLoading(false)
    if (error) { setErro('Erro ao salvar. Tente novamente.'); return }
    setSucesso(true)
    setForm({ vendedor_id:'', nome_cliente:'', veiculo_interesse:'', veiculo_valor:'', origem:'', data_fechamento:'', mensagem_inicial:'' })
    setTimeout(() => setSucesso(false), 3000)
  }

  return (
    <div className="p-4 md:p-8 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-[#1e3a5f] mb-6">Cadastrar Venda</h1>

      {sucesso && (
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-6">
          <CheckCircle size={20} />
          Venda registrada com sucesso!
        </div>
      )}
      {erro && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm">{erro}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vendedor *</label>
            <select name="vendedor_id" value={form.vendedor_id} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]">
              <option value="">Selecione o vendedor</option>
              {vendedores.map(v => <option key={v.id} value={v.id}>{v.nome}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome do cliente *</label>
            <input name="nome_cliente" value={form.nome_cliente} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              placeholder="Nome do cliente" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Veículo vendido *</label>
            <input name="veiculo_interesse" value={form.veiculo_interesse} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              placeholder="Ex: Honda Civic 2023" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Valor da venda *</label>
            <input name="veiculo_valor" value={form.veiculo_valor} onChange={handleChange} type="number"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              placeholder="R$ 0,00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Canal / Origem</label>
            <select name="origem" value={form.origem} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]">
              <option value="">Selecione a origem</option>
              {ORIGENS.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data de fechamento</label>
            <input name="data_fechamento" value={form.data_fechamento} onChange={handleChange} type="date"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Observação</label>
            <textarea name="mensagem_inicial" value={form.mensagem_inicial} onChange={handleChange} rows={3}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] resize-none"
              placeholder="Detalhes adicionais..." />
          </div>
        </div>
        <button type="submit" disabled={loading}
          className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition disabled:opacity-60">
          {loading ? 'Salvando...' : 'Registrar Venda'}
        </button>
      </form>
    </div>
  )
}
