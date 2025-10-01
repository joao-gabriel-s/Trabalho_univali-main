import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import BrandsPage from './pages/BrandsPage';
import ModelsPage from './pages/ModelsPage';
import CarsPage from './pages/CarsPage';
import UsersPage from './pages/UsersPage';
import RentalsPage from './pages/RentalsPage';
import { useAuth } from './hooks/useAuth';

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { token } = useAuth();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/locacoes" replace />} />
        <Route path="marcas" element={<BrandsPage />} />
        <Route path="modelos" element={<ModelsPage />} />
        <Route path="carros" element={<CarsPage />} />
        <Route path="usuarios" element={<UsersPage />} />
        <Route path="locacoes" element={<RentalsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
