import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const VARIANT_STYLES = {
  success: {
    container: 'border-savia-sage/20 bg-white text-savia-charcoal',
    icon: <CheckCircle2 className="h-5 w-5 text-savia-sage shrink-0" />,
  },
  error: {
    container: 'border-red-200 bg-white text-savia-charcoal',
    icon: <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />,
  },
  info: {
    container: 'border-savia-terracotta/30 bg-white text-savia-charcoal',
    icon: <Info className="h-5 w-5 text-savia-terracotta shrink-0" />,
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const style = VARIANT_STYLES[toast.variant] || VARIANT_STYLES.info;
        return (
          <div
            key={toast.id}
            className={`animate-fade-up flex items-start gap-3 rounded-xl border p-4 shadow-editorial ${style.container}`}
          >
            {style.icon}
            <div className="flex-1 text-sm">
              <p className="font-semibold leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-savia-muted">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Cerrar notificación"
              className="rounded-md p-1 text-savia-muted transition hover:bg-savia-sand hover:text-savia-charcoal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
