import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="layout">
      <nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <span className="brand">Locadora de Carros</span>
          <ul>
            <li>
              <NavLink to="/marcas">Marcas</NavLink>
            </li>
            <li>
              <NavLink to="/modelos">Modelos</NavLink>
            </li>
            <li>
              <NavLink to="/carros">Carros</NavLink>
            </li>
            <li>
              <NavLink to="/usuarios">Clientes</NavLink>
            </li>
            <li>
              <NavLink to="/locacoes">Locações</NavLink>
            </li>
          </ul>
          <div className="header-actions" style={{ marginLeft: 'auto', display: 'flex', gap: '1rem' }}>
            {user && <span>Olá, {user.nome}</span>}
            <button className="button secondary" onClick={handleLogout}>
              Sair
            </button>
          </div>
        </div>
      </nav>
      <main>
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
