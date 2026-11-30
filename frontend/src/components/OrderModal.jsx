import { useEffect, useState } from 'react';
import { X, Send, Calendar, MapPin, Sparkles, AlertCircle } from 'lucide-react';
import { createPedido, formatPrecioMXN } from '../services/api';
import { useToast } from '../context/ToastContext';

function getTomorrowISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export default function OrderModal({ open, onClose, selectedArreglo, arreglos = [] }) {
  const { addToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const [form, setForm] = useState({
    cliente_nombre: '',
    cliente_email: '',
    cliente_telefono: '',
    arreglo_id: '',
    cantidad: 1,
    fecha_entrega: getTomorrowISO(),
    direccion_entrega: '',
    notas: '',
  });

  useEffect(() => {
    if (open) {
      setForm({
        cliente_nombre: '',
        cliente_email: '',
        cliente_telefono: '',
        arreglo_id: selectedArreglo?.id || '',
        cantidad: 1,
        fecha_entrega: getTomorrowISO(),
        direccion_entrega: '',
        notas: '',
      });
      setFormErrors({});
      setServerError('');
    }
  }, [open, selectedArreglo]);

  if (!open) return null;

  const chosenArreglo = arreglos.find((a) => a.id === form.arreglo_id) || selectedArreglo;

  function validate() {
    const errors = {};
    if (form.cliente_nombre.trim().length < 2) {
      errors.cliente_nombre = 'Ingresa tu nombre completo.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.cliente_email.trim())) {
      errors.cliente_email = 'Ingresa un correo electrónico válido.';
    }
    if (form.cliente_telefono.trim().length < 7) {
      errors.cliente_telefono = 'Ingresa un teléfono de al menos 7 dígitos.';
    }
    if (!form.fecha_entrega) {
      errors.fecha_entrega = 'Selecciona la fecha de entrega.';
    }
    if (form.direccion_entrega.trim().length < 6) {
      errors.direccion_entrega = 'Especifica la dirección completa de entrega.';
    }
    if (Number(form.cantidad) < 1 || Number(form.cantidad) > 50) {
      errors.cantidad = 'La cantidad debe estar entre 1 y 50.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        cliente_nombre: form.cliente_nombre.trim(),
        cliente_email: form.cliente_email.trim(),
        cliente_telefono: form.cliente_telefono.trim(),
        arreglo_id: form.arreglo_id || null,
        arreglo_nombre: chosenArreglo ? chosenArreglo.nombre : 'Pedido Personalizado',
        cantidad: Number(form.cantidad),
        fecha_entrega: form.fecha_entrega,
        direccion_entrega: form.direccion_entrega.trim(),
        notas: form.notas.trim(),
      };

      const res = await createPedido(payload);
      addToast({
        title: 'Pedido recibido en el taller',
        description: res.mensaje || 'Nos pondremos en contacto para confirmar detalles.',
        variant: 'success',
      });
      onClose();
    } catch (err) {
      setServerError(err.message || 'No se pudo enviar tu pedido.');
      addToast({
        title: 'No se pudo registrar el pedido',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-savia-charcoal/55 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="animate-fade-up my-8 w-full max-w-xl overflow-hidden rounded-3xl border border-savia-border bg-savia-cream shadow-editorial"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-savia-border bg-white/70 px-6 py-5 sm:px-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-savia-terracotta">
              <Sparkles className="h-3.5 w-3.5" />
              Encargo Botánico
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-savia-charcoal">
              Solicitar Pedido
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-savia-muted transition hover:bg-savia-sand hover:text-savia-charcoal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6 sm:px-8" noValidate>
          {serverError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Selección de arreglo */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
                Arreglo o diseño
              </label>
              <select
                value={form.arreglo_id}
                onChange={(e) => setForm({ ...form, arreglo_id: e.target.value })}
                className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm text-savia-charcoal outline-none transition focus:border-savia-sage"
              >
                <option value="">✨ Pedido personalizado a medida</option>
                {arreglos.map((arr) => (
                  <option key={arr.id} value={arr.id}>
                    {arr.nombre} — {formatPrecioMXN(arr.precio)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
                Cantidad
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={form.cantidad}
                onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
                className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm text-savia-charcoal outline-none transition focus:border-savia-sage"
              />
              {formErrors.cantidad && (
                <p className="mt-1 text-xs text-red-600">{formErrors.cantidad}</p>
              )}
            </div>
          </div>

          {/* Datos del cliente */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
                Tu nombre *
              </label>
              <input
                type="text"
                placeholder="Ej. Elena Mendoza"
                value={form.cliente_nombre}
                onChange={(e) => setForm({ ...form, cliente_nombre: e.target.value })}
                className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm text-savia-charcoal outline-none transition focus:border-savia-sage"
              />
              {formErrors.cliente_nombre && (
                <p className="mt-1 text-xs text-red-600">{formErrors.cliente_nombre}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
                Teléfono / WhatsApp *
              </label>
              <input
                type="tel"
                placeholder="55 1234 5678"
                value={form.cliente_telefono}
                onChange={(e) => setForm({ ...form, cliente_telefono: e.target.value })}
                className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm text-savia-charcoal outline-none transition focus:border-savia-sage"
              />
              {formErrors.cliente_telefono && (
                <p className="mt-1 text-xs text-red-600">{formErrors.cliente_telefono}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
                Correo electrónico *
              </label>
              <input
                type="email"
                placeholder="elena@correo.com"
                value={form.cliente_email}
                onChange={(e) => setForm({ ...form, cliente_email: e.target.value })}
                className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm text-savia-charcoal outline-none transition focus:border-savia-sage"
              />
              {formErrors.cliente_email && (
                <p className="mt-1 text-xs text-red-600">{formErrors.cliente_email}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-savia-muted">
                <Calendar className="h-3.5 w-3.5" />
                Fecha de entrega *
              </label>
              <input
                type="date"
                value={form.fecha_entrega}
                onChange={(e) => setForm({ ...form, fecha_entrega: e.target.value })}
                className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm text-savia-charcoal outline-none transition focus:border-savia-sage"
              />
              {formErrors.fecha_entrega && (
                <p className="mt-1 text-xs text-red-600">{formErrors.fecha_entrega}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-savia-muted">
              <MapPin className="h-3.5 w-3.5" />
              Dirección de entrega *
            </label>
            <input
              type="text"
              placeholder="Calle, número, colonia y referencias"
              value={form.direccion_entrega}
              onChange={(e) => setForm({ ...form, direccion_entrega: e.target.value })}
              className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm text-savia-charcoal outline-none transition focus:border-savia-sage"
            />
            {formErrors.direccion_entrega && (
              <p className="mt-1 text-xs text-red-600">{formErrors.direccion_entrega}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
              Paleta de colores, dedicatoria o notas especiales
            </label>
            <textarea
              rows={3}
              placeholder="Cuéntanos el mensaje para la tarjeta manuscrita o preferencias botánicas..."
              value={form.notas}
              onChange={(e) => setForm({ ...form, notas: e.target.value })}
              className="w-full resize-none rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm text-savia-charcoal outline-none transition focus:border-savia-sage"
            />
          </div>

          <div className="flex flex-col-reverse items-center justify-end gap-3 border-t border-savia-border pt-5 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="w-full rounded-full border border-savia-border bg-white px-5 py-2.5 text-xs font-medium text-savia-charcoal transition hover:bg-savia-sand sm:w-auto"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-savia-sage px-6 py-2.5 text-xs font-medium tracking-wide text-savia-cream shadow-soft transition hover:bg-savia-sage-dark disabled:opacity-60 sm:w-auto"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Enviando solicitud...' : 'Confirmar solicitud'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
