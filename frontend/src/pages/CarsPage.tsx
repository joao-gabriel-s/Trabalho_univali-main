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
  ano: number;
  cor: string;
  observacoes?: string | null;
  modeloId: number;
  modelo: Modelo;
}

export default function CarsPage() {
  const [carros, setCarros] = useState<Carro[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [form, setForm] = useState({
    descricao: '',
    ano: new Date().getFullYear().toString(),
    cor: '',
    observacoes: '',
    modeloId: ''
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function load() {
    try {
      const [carrosResponse, modelosResponse] = await Promise.all([
        api.get<Carro[]>('/carros'),
        api.get<Modelo[]>('/modelos')
      ]);
      setCarros(carrosResponse.data);
      setModelos(modelosResponse.data);
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível carregar os carros'));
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
      descricao: form.descricao,
      ano: Number(form.ano),
      cor: form.cor,
      observacoes: form.observacoes || undefined,
      modeloId: Number(form.modeloId)
    };

    try {
      if (editingId) {
        await api.put(`/carros/${editingId}`, payload);
        setSuccess('Carro atualizado com sucesso');
      } else {
        await api.post('/carros', payload);
        setSuccess('Carro cadastrado com sucesso');
      }
      setForm({ descricao: '', ano: new Date().getFullYear().toString(), cor: '', observacoes: '', modeloId: '' });
      setEditingId(null);
      await load();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível salvar o carro'));
    }
  }

  function handleEdit(carro: Carro) {
    setEditingId(carro.id);
    setForm({
      descricao: carro.descricao,
      ano: carro.ano.toString(),
      cor: carro.cor,
      observacoes: carro.observacoes ?? '',
      modeloId: carro.modeloId.toString()
    });
  }

  async function handleDelete(id: number) {
    if (!confirm('Deseja realmente excluir este carro?')) {
      return;
    }
    try {
      await api.delete(`/carros/${id}`);
      setSuccess('Carro excluído');
      await load();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível excluir o carro'));
    }
  }

  return (
    <div className="card">
      <div className="page-title">
        <div>
          <h1>Carros</h1>
          <p>Cadastre os veículos disponíveis para locação.</p>
        </div>
      </div>

      <form className="form-grid two-columns" onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
        <div className="field">
          <label htmlFor="descricao">Descrição</label>
          <input
            id="descricao"
            value={form.descricao}
            onChange={(e) => setForm((current) => ({ ...current, descricao: e.target.value }))}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="modeloId">Modelo</label>
          <select
            id="modeloId"
            value={form.modeloId}
            onChange={(e) => setForm((current) => ({ ...current, modeloId: e.target.value }))}
            required
          >
            <option value="">Selecione</option>
            {modelos.map((modelo) => (
              <option key={modelo.id} value={modelo.id}>
                {modelo.descricao} ({modelo.marca?.descricao})
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="ano">Ano</label>
          <input
            id="ano"
            type="number"
            min="1900"
            max={new Date().getFullYear() + 1}
            value={form.ano}
            onChange={(e) => setForm((current) => ({ ...current, ano: e.target.value }))}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="cor">Cor</label>
          <input
            id="cor"
            value={form.cor}
            onChange={(e) => setForm((current) => ({ ...current, cor: e.target.value }))}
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
                setForm({ descricao: '', ano: new Date().getFullYear().toString(), cor: '', observacoes: '', modeloId: '' });
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {error && <div className="alert">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      {carros.length === 0 ? (
        <div className="empty-state">Nenhum carro cadastrado</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Descrição</th>
              <th>Modelo</th>
              <th>Ano</th>
              <th>Cor</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {carros.map((carro) => (
              <tr key={carro.id}>
                <td>{carro.id}</td>
                <td>{carro.descricao}</td>
                <td>
                  {carro.modelo?.descricao} ({carro.modelo?.marca?.descricao})
                </td>
                <td>{carro.ano}</td>
                <td>{carro.cor}</td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="button secondary" type="button" onClick={() => handleEdit(carro)}>
                    Editar
                  </button>
                  <button className="button danger" type="button" onClick={() => handleDelete(carro.id)}>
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
