import { FormEvent, useEffect, useState } from 'react';
import api from '../api';
import { getErrorMessage } from '../utils/getErrorMessage';

interface Marca {
  id: number;
  descricao: string;
}

interface Modelo {
  id: number;
  descricao: string;
  marca: Marca;
}

interface Carro {
  id: number;
  descricao: string;
  modelo: Modelo;
}

interface Usuario {
  id: number;
  nome: string;
  email: string;
}

interface Locacao {
  id: number;
  carroId: number;
  clienteId: number;
  dataRetirada: string;
  dataDevolucao: string;
  valor: number;
  observacoes?: string | null;
  carro: Carro;
  cliente: Usuario;
}

const today = new Date().toISOString().slice(0, 10);

export default function RentalsPage() {
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [carros, setCarros] = useState<Carro[]>([]);
  const [clientes, setClientes] = useState<Usuario[]>([]);
  const [form, setForm] = useState({
    carroId: '',
    clienteId: '',
    dataRetirada: today,
    dataDevolucao: today,
    valor: '0',
    observacoes: ''
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function load() {
    try {
      const [locacoesResponse, carrosResponse, clientesResponse] = await Promise.all([
        api.get<Locacao[]>('/locacoes'),
        api.get<Carro[]>('/carros'),
        api.get<Usuario[]>('/usuarios')
      ]);
      setLocacoes(locacoesResponse.data);
      setCarros(carrosResponse.data);
      setClientes(clientesResponse.data);
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível carregar as locações'));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const payload = {
      carroId: Number(form.carroId),
      clienteId: Number(form.clienteId),
      dataRetirada: form.dataRetirada,
      dataDevolucao: form.dataDevolucao,
      valor: Number(form.valor),
      observacoes: form.observacoes || undefined
    };

    try {
      if (editingId) {
        await api.put(`/locacoes/${editingId}`, payload);
        setSuccess('Locação atualizada com sucesso');
      } else {
        await api.post('/locacoes', payload);
        setSuccess('Locação cadastrada com sucesso');
      }
      setForm({ carroId: '', clienteId: '', dataRetirada: today, dataDevolucao: today, valor: '0', observacoes: '' });
      setEditingId(null);
      await load();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível salvar a locação'));
    }
  }

  function handleEdit(locacao: Locacao) {
    setEditingId(locacao.id);
    setForm({
      carroId: locacao.carroId.toString(),
      clienteId: locacao.clienteId.toString(),
      dataRetirada: locacao.dataRetirada.slice(0, 10),
      dataDevolucao: locacao.dataDevolucao.slice(0, 10),
      valor: locacao.valor.toString(),
      observacoes: locacao.observacoes ?? ''
    });
  }

  async function handleDelete(id: number) {
    if (!confirm('Deseja realmente excluir esta locação?')) {
      return;
    }
    try {
      await api.delete(`/locacoes/${id}`);
      setSuccess('Locação excluída');
      await load();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível excluir a locação'));
    }
  }

  return (
    <div className="card">
      <div className="page-title">
        <div>
          <h1>Locações</h1>
          <p>Controle completo das locações realizadas pelos clientes.</p>
        </div>
      </div>

      <form className="form-grid two-columns" onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
        <div className="field">
          <label htmlFor="carroId">Carro</label>
          <select
            id="carroId"
            value={form.carroId}
            onChange={(e) => setForm((current) => ({ ...current, carroId: e.target.value }))}
            required
          >
            <option value="">Selecione</option>
            {carros.map((carro) => (
              <option key={carro.id} value={carro.id}>
                {carro.descricao} ({carro.modelo?.descricao})
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="clienteId">Cliente</label>
          <select
            id="clienteId"
            value={form.clienteId}
            onChange={(e) => setForm((current) => ({ ...current, clienteId: e.target.value }))}
            required
          >
            <option value="">Selecione</option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="dataRetirada">Data de retirada</label>
          <input
            id="dataRetirada"
            type="date"
            value={form.dataRetirada}
            onChange={(e) => setForm((current) => ({ ...current, dataRetirada: e.target.value }))}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="dataDevolucao">Data de devolução</label>
          <input
            id="dataDevolucao"
            type="date"
            value={form.dataDevolucao}
            onChange={(e) => setForm((current) => ({ ...current, dataDevolucao: e.target.value }))}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="valor">Valor</label>
          <input
            id="valor"
            type="number"
            min="0"
            step="0.01"
            value={form.valor}
            onChange={(e) => setForm((current) => ({ ...current, valor: e.target.value }))}
            required
          />
        </div>
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label htmlFor="observacoes">Observações</label>
          <textarea
            id="observacoes"
            rows={3}
            value={form.observacoes}
            onChange={(e) => setForm((current) => ({ ...current, observacoes: e.target.value }))}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="button" type="submit">
            {editingId ? 'Atualizar' : 'Cadastrar'}
          </button>
          {editingId && (
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ carroId: '', clienteId: '', dataRetirada: today, dataDevolucao: today, valor: '0', observacoes: '' });
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {error && <div className="alert">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      {locacoes.length === 0 ? (
        <div className="empty-state">Nenhuma locação cadastrada</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Carro</th>
              <th>Cliente</th>
              <th>Retirada</th>
              <th>Devolução</th>
              <th>Valor</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {locacoes.map((locacao) => (
              <tr key={locacao.id}>
                <td>{locacao.id}</td>
                <td>
                  {locacao.carro?.descricao} ({locacao.carro?.modelo?.descricao})
                </td>
                <td>{locacao.cliente?.nome}</td>
                <td>{new Date(locacao.dataRetirada).toLocaleDateString()}</td>
                <td>{new Date(locacao.dataDevolucao).toLocaleDateString()}</td>
                <td>
                  {locacao.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="button secondary" type="button" onClick={() => handleEdit(locacao)}>
                    Editar
                  </button>
                  <button className="button danger" type="button" onClick={() => handleDelete(locacao.id)}>
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
