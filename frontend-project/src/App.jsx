import { useEffect, useState } from 'react';
import api from './api';
import Navigation from './components/Navigation';
import Login from './pages/Login';
import Products from './pages/Products';
import Sales from './pages/Sales';
import StockStatus from './pages/StockStatus';
import Reports from './pages/Reports';

const pageComponents = {
  Products,
  Sales,
  StockStatus,
  Reports
};

export default function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('Products');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await api.get('/session');
        setUser(response.data.user);
      } catch {
        setUser(null);
      }
    };
    checkSession();
  }, []);

  const handleLogin = async (credentials) => {
    try {
      const response = await api.post('/login', credentials);
      setUser(response.data);
      setLoginError('');
    } catch (error) {
      setLoginError(error.response?.data?.message || 'Login failed');
    }
  };

  const handleLogout = async () => {
    await api.post('/logout');
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} error={loginError} />;
  }

  const PageComponent = pageComponents[currentPage] || Products;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navigation current={currentPage} setCurrent={setCurrentPage} onLogout={handleLogout} />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-4 rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-600">Logged in as <strong>{user.username}</strong></p>
        </div>
        <PageComponent />
      </main>
    </div>
  );
}
