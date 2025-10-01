import { FormEvent, useEffect, useState } from 'react';
import api from '../api';
import { getErrorMessage } from '../utils/getErrorMessage';

interface Marca {
  id: number;
  descricao: string;
}

export default function BrandsPage() {
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState({ descricao: '' });
  const [editingId, setEditingId] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get<Marca[]>('/marcas');
      setMarcas(data);
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível carregar as marcas'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      if (editingId) {
        await api.put(`/marcas/${editingId}`, form);
        setSuccess('Marca atualizada com sucesso');
      } else {
        await api.post('/marcas', form);
        setSuccess('Marca criada com sucesso');
      }
      setForm({ descricao: '' });
      setEditingId(null);
      await load();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível salvar a marca'));
    }
  }

  async function handleEdit(marca: Marca) {
    setEditingId(marca.id);
    setForm({ descricao: marca.descricao });
  }

  async function handleDelete(id: number) {
    if (!confirm('Deseja realmente excluir esta marca?')) {
      return;
    }
    try {
      await api.delete(`/marcas/${id}`);
      setSuccess('Marca excluída');
      await load();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível excluir a marca'));
    }
  }

  return (
    <div className="card">
      <div className="page-title">
        <div>
          <h1>Marcas</h1>
          <p>Cadastre as marcas de veículos disponíveis na locadora.</p>
        </div>
      </div>

      <form className="form-grid" onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
        <div className="field">
          <label htmlFor="descricao">Descrição</label>
          <input
            id="descricao"
            value={form.descricao}
            onChange={(e) => setForm({ descricao: e.target.value })}
            required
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
                setForm({ descricao: '' });
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {error && <div className="alert">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      {loading ? (
        <p>Carregando...</p>
      ) : marcas.length === 0 ? (
        <div className="empty-state">Nenhuma marca cadastrada</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Descrição</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {marcas.map((marca) => (
              <tr key={marca.id}>
                <td>{marca.id}</td>
                <td>{marca.descricao}</td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="button secondary" type="button" onClick={() => handleEdit(marca)}>
                    Editar
                  </button>
                  <button className="button danger" type="button" onClick={() => handleDelete(marca.id)}>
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
