import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000'
});

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('locadora.auth');
  if (stored) {
    try {
      const { token } = JSON.parse(stored) as { token: string };
      if (token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      localStorage.removeItem('locadora.auth');
    }
  }
  return config;
});

export default api;
