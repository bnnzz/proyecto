import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Flower2,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/admin';

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    if (password.length < 4) {
      setError('Ingresa tu contraseña de acceso.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      addToast({
        title: res.mensaje || 'Sesión iniciada',
        description: 'Acceso concedido al panel administrativo del atelier.',
        variant: 'success',
      });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión. Verifica tus datos.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-5 py-16 sm:px-8">
      <div className="animate-fade-up w-full max-w-md">
        {/* Identidad superior */}
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-savia-sage text-savia-cream shadow-soft">
            <Flower2 className="h-6 w-6 stroke-[1.6]" />
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-savia-terracotta">
            Acceso Restringido · Atelier
          </p>
          <h1 className="mt-1.5 font-serif text-4xl font-medium text-savia-charcoal">
            Panel Administrativo
          </h1>
          <p className="mt-2 text-sm text-savia-muted">
            Inicia sesión para gestionar el catálogo floral y los pedidos del
            taller.
          </p>
        </div>

        {/* Tarjeta de acceso */}
        <div className="rounded-3xl border border-savia-border bg-white p-7 shadow-editorial sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted"
              >
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-savia-muted" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@savia.mx"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-savia-border bg-savia-cream/60 py-2.5 pl-10 pr-4 text-sm text-savia-charcoal outline-none transition focus:border-savia-sage focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted"
              >
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-savia-muted" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-savia-border bg-savia-cream/60 py-2.5 pl-10 pr-11 text-sm text-savia-charcoal outline-none transition focus:border-savia-sage focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-savia-muted transition hover:text-savia-charcoal"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-savia-sage px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-savia-cream shadow-soft transition hover:bg-savia-sage-dark disabled:opacity-60"
            >
              <span>{submitting ? 'Verificando acceso...' : 'Entrar al panel'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-savia-border/80 pt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-savia-muted transition hover:text-savia-sage"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver a la tienda pública
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
