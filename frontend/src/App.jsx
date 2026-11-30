import { useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import OrderModal from './components/OrderModal';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';

function AppLayout() {
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedArreglo, setSelectedArreglo] = useState(null);
  const [catalogCache, setCatalogCache] = useState([]);

  const handleOpenOrderModal = useCallback((arreglo = null) => {
    setSelectedArreglo(arreglo);
    setOrderModalOpen(true);
  }, []);

  const handleCatalogLoaded = useCallback((list) => {
    setCatalogCache(list);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-savia-cream text-savia-charcoal">
      <Navbar onOpenOrderModal={handleOpenOrderModal} />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onOpenOrderModal={handleOpenOrderModal}
                onCatalogLoaded={handleCatalogLoaded}
              />
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      <OrderModal
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        selectedArreglo={selectedArreglo}
        arreglos={catalogCache}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppLayout />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
