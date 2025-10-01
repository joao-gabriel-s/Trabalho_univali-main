import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/getErrorMessage';

interface AuthResponse {
  token: string;
  usuario: {
    id: number;
    nome: string;
    email: string;
  };
}

export default function LoginPage() {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ nome: '', email: '', senha: '' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) {
      navigate('/');
    }
  }, [token, navigate]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    try {
      if (mode === 'login') {
        const { data } = await api.post<AuthResponse>('/auth/login', {
          email: form.email,
          senha: form.senha
        });
        login(data.token, data.usuario);
      } else {
        const { data } = await api.post<AuthResponse>('/auth/register', {
          nome: form.nome,
          email: form.email,
          senha: form.senha
        });
        login(data.token, data.usuario);
      }
      navigate('/');
    } catch (err: any) {
      setError(getErrorMessage(err, 'Não foi possível autenticar'));
    }
  }

  return (
    <div className="layout">
      <main>
        <div className="container" style={{ maxWidth: 420 }}>
          <div className="card">
            <h1 style={{ marginTop: 0 }}>{mode === 'login' ? 'Entrar' : 'Criar conta'}</h1>
            <p style={{ marginBottom: '1.5rem', color: '#475569' }}>
              Acesse o painel da Locadora de Carros
            </p>
            <form className="form-grid" onSubmit={handleSubmit}>
              {mode === 'register' && (
                <div className="field">
                  <label htmlFor="nome">Nome</label>
                  <input
                    id="nome"
                    value={form.nome}
                    onChange={(e) => setForm((current) => ({ ...current, nome: e.target.value }))}
                    required
                  />
                </div>
              )}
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
                  required
                  minLength={6}
                />
              </div>
              <button className="button" type="submit">
                {mode === 'login' ? 'Entrar' : 'Cadastrar'}
              </button>
            </form>
            {error && <div className="alert">{error}</div>}
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              {mode === 'login' ? (
                <button className="button secondary" type="button" onClick={() => setMode('register')}>
                  Criar conta
                </button>
              ) : (
                <button className="button secondary" type="button" onClick={() => setMode('login')}>
                  Já tenho conta
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
