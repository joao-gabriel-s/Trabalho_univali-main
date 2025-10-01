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
  marcaId: number;
  marca: Marca;
}

export default function ModelsPage() {
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [form, setForm] = useState({ descricao: '', marcaId: '' });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function load() {
    try {
      const [modelosResponse, marcasResponse] = await Promise.all([
        api.get<Modelo[]>('/modelos'),
        api.get<Marca[]>('/marcas')
      ]);
      setModelos(modelosResponse.data);
      setMarcas(marcasResponse.data);
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível carregar os modelos'));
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
      marcaId: Number(form.marcaId)
    };

    try {
      if (editingId) {
        await api.put(`/modelos/${editingId}`, payload);
        setSuccess('Modelo atualizado com sucesso');
      } else {
        await api.post('/modelos', payload);
        setSuccess('Modelo cadastrado com sucesso');
      }
      setForm({ descricao: '', marcaId: '' });
      setEditingId(null);
      await load();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível salvar o modelo'));
    }
  }

  function handleEdit(modelo: Modelo) {
    setEditingId(modelo.id);
    setForm({ descricao: modelo.descricao, marcaId: String(modelo.marcaId) });
  }

  async function handleDelete(id: number) {
    if (!confirm('Deseja realmente excluir este modelo?')) {
      return;
    }
    try {
      await api.delete(`/modelos/${id}`);
      setSuccess('Modelo excluído');
      await load();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível excluir o modelo'));
    }
  }

  return (
    <div className="card">
      <div className="page-title">
        <div>
          <h1>Modelos</h1>
          <p>Associe os modelos às suas respectivas marcas.</p>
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
          <label htmlFor="marcaId">Marca</label>
          <select
            id="marcaId"
            value={form.marcaId}
            onChange={(e) => setForm((current) => ({ ...current, marcaId: e.target.value }))}
            required
          >
            <option value="">Selecione</option>
            {marcas.map((marca) => (
              <option key={marca.id} value={marca.id}>
                {marca.descricao}
              </option>
            ))}
          </select>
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
                setForm({ descricao: '', marcaId: '' });
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {error && <div className="alert">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      {modelos.length === 0 ? (
        <div className="empty-state">Nenhum modelo cadastrado</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Descrição</th>
              <th>Marca</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {modelos.map((modelo) => (
              <tr key={modelo.id}>
                <td>{modelo.id}</td>
                <td>{modelo.descricao}</td>
                <td>{modelo.marca?.descricao}</td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="button secondary" type="button" onClick={() => handleEdit(modelo)}>
                    Editar
                  </button>
                  <button className="button danger" type="button" onClick={() => handleDelete(modelo.id)}>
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
