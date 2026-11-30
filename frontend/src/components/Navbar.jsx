import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Flower2,
  LayoutDashboard,
  Sparkles,
  ArrowLeft,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar({ onOpenOrderModal }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, usuario, logout } = useAuth();
  const { addToast } = useToast();

  const isAdmin = pathname.startsWith('/admin');
  const isLogin = pathname.startsWith('/login');

  function handleLogout() {
    logout();
    addToast({
      title: 'Sesión cerrada',
      description: 'Has salido del panel administrativo de forma segura.',
      variant: 'info',
    });
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-savia-border/80 bg-savia-cream/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-savia-sage text-savia-cream transition group-hover:bg-savia-sage-dark">
            <Flower2 className="h-5 w-5 stroke-[1.6]" />
          </div>
          <div>
            <span className="block font-serif text-2xl font-semibold leading-none tracking-[0.06em] text-savia-charcoal">
              SAVIA
            </span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.22em] text-savia-muted">
              Atelier Floral
            </span>
          </div>
        </Link>

        {/* Navigation */}
        {!isAdmin && !isLogin ? (
          <nav className="hidden items-center gap-8 text-xs font-medium uppercase tracking-[0.16em] text-savia-muted md:flex">
            <a href="#catalogo" className="transition hover:text-savia-charcoal">
              Catálogo
            </a>
            <a href="#taller" className="transition hover:text-savia-charcoal">
              El Taller
            </a>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 transition hover:text-savia-sage"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Panel Admin
            </Link>
          </nav>
        ) : isAdmin ? (
          <div className="hidden items-center gap-2 rounded-full border border-savia-sage/20 bg-savia-sage-soft px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-savia-sage md:inline-flex">
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Panel Administrativo</span>
            {usuario?.nombre && (
              <span className="normal-case tracking-normal text-savia-charcoal/70">
                · {usuario.nombre}
              </span>
            )}
          </div>
        ) : null}

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {!isAdmin && !isLogin ? (
            <>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-full border border-savia-border bg-white px-3.5 py-2 text-xs font-medium text-savia-charcoal transition hover:border-savia-sage/40 hover:bg-savia-sand md:hidden"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Admin
              </Link>
              <button
                type="button"
                onClick={() => onOpenOrderModal?.(null)}
                className="inline-flex items-center gap-2 rounded-full bg-savia-sage px-4 py-2.5 text-xs font-medium tracking-wide text-savia-cream shadow-soft transition hover:bg-savia-sage-dark sm:px-5"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Pedido a medida</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-savia-border bg-white px-4 py-2 text-xs font-medium text-savia-charcoal transition hover:border-savia-sage hover:text-savia-sage"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Volver a la tienda</span>
                <span className="sm:hidden">Tienda</span>
              </Link>

              {isAdmin && isAuthenticated && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-savia-border bg-white px-3.5 py-2 text-xs font-medium text-savia-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Cerrar sesión</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
