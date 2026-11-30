import { useEffect, useState } from 'react';
import { X, Save, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { CATEGORIAS_ARREGLO } from '../services/api';

const EMPTY_FORM = {
  nombre: '',
  descripcion: '',
  categoria: CATEGORIAS_ARREGLO[0],
  precio: '',
  stock: '',
  imagen_url: '',
  destacado: false,
};

export default function ArrangementModal({
  open,
  onClose,
  initialData = null,
  onSubmit,
  submitting = false,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const isEditing = Boolean(initialData?.id);

  useEffect(() => {
    if (open) {
      if (initialData) {
        setForm({
          nombre: initialData.nombre || '',
          descripcion: initialData.descripcion || '',
          categoria: initialData.categoria || CATEGORIAS_ARREGLO[0],
          precio: String(initialData.precio ?? ''),
          stock: String(initialData.stock ?? ''),
          imagen_url: initialData.imagen_url || '',
          destacado: Boolean(initialData.destacado),
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setErrors({});
    }
  }, [open, initialData]);

  if (!open) return null;

  function validate() {
    const next = {};
    if (form.nombre.trim().length < 2) {
      next.nombre = 'El nombre debe tener al menos 2 caracteres.';
    }
    if (form.descripcion.trim().length < 5) {
      next.descripcion = 'La descripción debe tener al menos 5 caracteres.';
    }
    const precioNum = Number(form.precio);
    if (form.precio === '' || Number.isNaN(precioNum) || precioNum < 0) {
      next.precio = 'Ingresa un precio válido (>= 0).';
    }
    const stockNum = Number(form.stock);
    if (
      form.stock === '' ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      next.stock = 'Ingresa un stock entero (>= 0).';
    }
    if (form.imagen_url.trim()) {
      try {
        new URL(form.imagen_url.trim());
      } catch {
        next.imagen_url = 'Ingresa una URL válida (https://...).';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      categoria: form.categoria,
      precio: Number(form.precio),
      stock: Number(form.stock),
      imagen_url: form.imagen_url.trim() || null,
      destacado: Boolean(form.destacado),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-savia-charcoal/55 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="animate-fade-up my-8 w-full max-w-xl overflow-hidden rounded-3xl border border-savia-border bg-savia-cream shadow-editorial"
      >
        <div className="flex items-start justify-between border-b border-savia-border bg-white/70 px-6 py-5 sm:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-savia-terracotta">
              Inventario del Atelier
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-savia-charcoal">
              {isEditing ? 'Editar Arreglo Floral' : 'Nuevo Arreglo Floral'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-full p-2 text-savia-muted transition hover:bg-savia-sand hover:text-savia-charcoal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6 sm:px-8" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
                Nombre del arreglo *
              </label>
              <input
                type="text"
                placeholder="Ej. Bruma de Salvia"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-savia-sage"
              />
              {errors.nombre && (
                <p className="mt-1 text-xs text-red-600">{errors.nombre}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
                Categoría *
              </label>
              <select
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-savia-sage"
              >
                {CATEGORIAS_ARREGLO.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
              Descripción botánica *
            </label>
            <textarea
              rows={3}
              placeholder="Describe las flores de temporada, follaje y presentación..."
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              className="w-full resize-none rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-savia-sage"
            />
            {errors.descripcion && (
              <p className="mt-1 text-xs text-red-600">{errors.descripcion}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
                Precio (MXN) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="1250"
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
                className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-savia-sage"
              />
              {errors.precio && (
                <p className="mt-1 text-xs text-red-600">{errors.precio}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-savia-muted">
                Stock disponible *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="5"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-savia-sage"
              />
              {errors.stock && (
                <p className="mt-1 text-xs text-red-600">{errors.stock}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-savia-muted">
              <ImageIcon className="h-3.5 w-3.5" />
              URL de fotografía
            </label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={form.imagen_url}
              onChange={(e) => setForm({ ...form, imagen_url: e.target.value })}
              className="w-full rounded-xl border border-savia-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-savia-sage"
            />
            {errors.imagen_url && (
              <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.imagen_url}
              </p>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-savia-border bg-white px-4 py-3">
            <input
              type="checkbox"
              checked={form.destacado}
              onChange={(e) => setForm({ ...form, destacado: e.target.checked })}
              className="h-4 w-4 rounded border-savia-border accent-savia-sage"
            />
            <div>
              <span className="block text-sm font-medium text-savia-charcoal">
                Marcar como pieza destacada
              </span>
              <span className="block text-xs text-savia-muted">
                Aparecerá primero en el catálogo público con insignia editorial.
              </span>
            </div>
          </label>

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
              <Save className="h-3.5 w-3.5" />
              {submitting
                ? 'Guardando...'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Crear arreglo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
