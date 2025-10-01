import { FormEvent, useEffect, useState } from 'react';
import api from '../api';
import { getErrorMessage } from '../utils/getErrorMessage';

interface Usuario {
  id: number;
  nome: string;
  email: string;
}

export default function UsersPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [form, setForm] = useState({ nome: '', email: '', senha: '' });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function load() {
    try {
      const { data } = await api.get<Usuario[]>('/usuarios');
      setUsuarios(data);
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível carregar os usuários'));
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
        await api.put(`/usuarios/${editingId}`, {
          nome: form.nome,
          email: form.email,
          ...(form.senha ? { senha: form.senha } : {})
        });
        setSuccess('Usuário atualizado com sucesso');
      } else {
        await api.post('/usuarios', form);
        setSuccess('Usuário cadastrado com sucesso');
      }
      setForm({ nome: '', email: '', senha: '' });
      setEditingId(null);
      await load();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível salvar o usuário'));
    }
  }

  function handleEdit(usuario: Usuario) {
    setEditingId(usuario.id);
    setForm({ nome: usuario.nome, email: usuario.email, senha: '' });
  }

  async function handleDelete(id: number) {
    if (!confirm('Deseja realmente excluir este usuário?')) {
      return;
    }
    try {
      await api.delete(`/usuarios/${id}`);
      setSuccess('Usuário excluído');
      await load();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível excluir o usuário'));
    }
  }

  return (
    <div className="card">
      <div className="page-title">
        <div>
          <h1>Clientes</h1>
          <p>Gerencie os clientes cadastrados para locação.</p>
        </div>
      </div>

      <form className="form-grid two-columns" onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
        <div className="field">
          <label htmlFor="nome">Nome</label>
          <input
            id="nome"
            value={form.nome}
            onChange={(e) => setForm((current) => ({ ...current, nome: e.target.value }))}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            type="password"
            value={form.senha}
            onChange={(e) => setForm((current) => ({ ...current, senha: e.target.value }))}
            minLength={editingId ? 0 : 6}
            placeholder={editingId ? 'Preencha para alterar' : ''}
            required={!editingId}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
          <button className="button" type="submit">
            {editingId ? 'Atualizar' : 'Cadastrar'}
          </button>
          {editingId && (
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ nome: '', email: '', senha: '' });
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {error && <div className="alert">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      {usuarios.length === 0 ? (
        <div className="empty-state">Nenhum cliente cadastrado</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id}>
                <td>{usuario.id}</td>
                <td>{usuario.nome}</td>
                <td>{usuario.email}</td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="button secondary" type="button" onClick={() => handleEdit(usuario)}>
                    Editar
                  </button>
                  <button className="button danger" type="button" onClick={() => handleDelete(usuario.id)}>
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
