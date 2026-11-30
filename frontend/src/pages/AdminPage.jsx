import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Flower2,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  Search,
  Calendar,
  MapPin,
  Mail,
  Phone,
} from 'lucide-react';
import {
  ESTADOS_PEDIDO,
  createArreglo,
  deleteArreglo,
  deletePedido,
  fetchArreglos,
  fetchPedidos,
  formatPrecioMXN,
  updateArreglo,
  updateEstadoPedido,
} from '../services/api';
import { useToast } from '../context/ToastContext';
import { AdminTableSkeleton } from '../components/Skeletons';
import ArrangementModal from '../components/ArrangementModal';
import ConfirmModal from '../components/ConfirmModal';

const ESTADO_BADGE = {
  Pendiente: 'bg-amber-50 text-amber-800 border-amber-200',
  'En preparación': 'bg-savia-terracotta-soft text-savia-terracotta border-savia-terracotta/30',
  Entregado: 'bg-savia-sage-soft text-savia-sage border-savia-sage/20',
};

const FALLBACK_THUMB =
  'https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=300&q=70';

export default function AdminPage() {
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('arreglos');
  const [arreglos, setArreglos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtros internos
  const [searchArreglo, setSearchArreglo] = useState('');
  const [filtroEstadoPedido, setFiltroEstadoPedido] = useState('Todos');

  // Modales Arreglos
  const [arrangementModalOpen, setArrangementModalOpen] = useState(false);
  const [editingArreglo, setEditingArreglo] = useState(null);
  const [savingArreglo, setSavingArreglo] = useState(false);

  // Confirmación de borrado
  const [confirmTarget, setConfirmTarget] = useState(null); // { type: 'arreglo'|'pedido', item }
  const [deleting, setDeleting] = useState(false);

  // Estado de actualización inline de pedido
  const [updatingPedidoId, setUpdatingPedidoId] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [arrRes, pedRes] = await Promise.all([
        fetchArreglos(),
        fetchPedidos(),
      ]);
      setArreglos(arrRes.data || []);
      setPedidos(pedRes.data || []);
    } catch (err) {
      setError(err.message || 'Error al cargar datos del panel administrativo.');
      addToast({
        title: 'Error de conexión con la API',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Métricas del dashboard
  const stats = useMemo(() => {
    const totalArreglos = arreglos.length;
    const totalUnidades = arreglos.reduce((acc, a) => acc + Number(a.stock || 0), 0);
    const stockBajo = arreglos.filter((a) => Number(a.stock) <= 3).length;
    const pedidosPendientes = pedidos.filter((p) => p.estado === 'Pendiente').length;
    const pedidosEntregados = pedidos.filter((p) => p.estado === 'Entregado').length;
    return {
      totalArreglos,
      totalUnidades,
      stockBajo,
      pedidosPendientes,
      pedidosEntregados,
      totalPedidos: pedidos.length,
    };
  }, [arreglos, pedidos]);

  const filteredArreglos = useMemo(() => {
    const q = searchArreglo.trim().toLowerCase();
    if (!q) return arreglos;
    return arreglos.filter(
      (a) =>
        a.nombre.toLowerCase().includes(q) ||
        a.categoria.toLowerCase().includes(q)
    );
  }, [arreglos, searchArreglo]);

  const filteredPedidos = useMemo(() => {
    if (filtroEstadoPedido === 'Todos') return pedidos;
    return pedidos.filter((p) => p.estado === filtroEstadoPedido);
  }, [pedidos, filtroEstadoPedido]);

  // CRUD Arreglos
  async function handleSaveArreglo(formData) {
    setSavingArreglo(true);
    try {
      if (editingArreglo?.id) {
        const res = await updateArreglo(editingArreglo.id, formData);
        setArreglos((prev) =>
          prev.map((a) => (a.id === editingArreglo.id ? res.data : a))
        );
        addToast({
          title: 'Arreglo actualizado',
          description: `"${res.data.nombre}" se guardó correctamente.`,
          variant: 'success',
        });
      } else {
        const res = await createArreglo(formData);
        setArreglos((prev) => [res.data, ...prev]);
        addToast({
          title: 'Arreglo creado',
          description: `"${res.data.nombre}" ya está visible en el catálogo.`,
          variant: 'success',
        });
      }
      setArrangementModalOpen(false);
      setEditingArreglo(null);
    } catch (err) {
      addToast({
        title: 'No se pudo guardar el arreglo',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setSavingArreglo(false);
    }
  }

  // Actualizar estado de pedido (PUT /api/pedidos/:id)
  async function handleChangeEstado(pedidoId, nuevoEstado) {
    setUpdatingPedidoId(pedidoId);
    try {
      const res = await updateEstadoPedido(pedidoId, nuevoEstado);
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedidoId ? res.data : p))
      );
      addToast({
        title: 'Estado actualizado',
        description: `Pedido marcado como "${nuevoEstado}".`,
        variant: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Error al cambiar estado',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setUpdatingPedidoId(null);
    }
  }

  // Eliminar Arreglo o Pedido (DELETE)
  async function handleConfirmDelete() {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      if (confirmTarget.type === 'arreglo') {
        await deleteArreglo(confirmTarget.item.id);
        setArreglos((prev) =>
          prev.filter((a) => a.id !== confirmTarget.item.id)
        );
        addToast({
          title: 'Arreglo eliminado',
          description: `"${confirmTarget.item.nombre}" fue removido del inventario.`,
          variant: 'info',
        });
      } else {
        await deletePedido(confirmTarget.item.id);
        setPedidos((prev) =>
          prev.filter((p) => p.id !== confirmTarget.item.id)
        );
        addToast({
          title: 'Pedido eliminado',
          description: `El pedido de ${confirmTarget.item.cliente_nombre} fue eliminado.`,
          variant: 'info',
        });
      }
      setConfirmTarget(null);
    } catch (err) {
      addToast({
        title: 'No se pudo eliminar',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-savia-terracotta">
            Gestión del Atelier
          </p>
          <h1 className="mt-1 font-serif text-4xl font-medium text-savia-charcoal">
            Inventario y Pedidos
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-savia-border bg-white px-4 py-2.5 text-xs font-medium text-savia-charcoal transition hover:bg-savia-sand disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sincronizar
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingArreglo(null);
              setArrangementModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-savia-sage px-5 py-2.5 text-xs font-medium text-savia-cream shadow-soft transition hover:bg-savia-sage-dark"
          >
            <Plus className="h-4 w-4" />
            Nuevo arreglo
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-savia-border bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-savia-muted">
              Total Arreglos
            </span>
            <Flower2 className="h-5 w-5 text-savia-sage" />
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-savia-charcoal">
            {stats.totalArreglos}
          </p>
          <p className="mt-1 text-xs text-savia-muted">
            {stats.totalUnidades} unidades totales en taller
          </p>
        </div>

        <div className="rounded-2xl border border-savia-border bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-savia-muted">
              Pedidos Pendientes
            </span>
            <ClipboardList className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-savia-charcoal">
            {stats.pedidosPendientes}
          </p>
          <p className="mt-1 text-xs text-savia-muted">
            de {stats.totalPedidos} pedidos registrados
          </p>
        </div>

        <div className="rounded-2xl border border-savia-border bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-savia-muted">
              Stock Bajo (&le; 3)
            </span>
            <AlertTriangle className="h-5 w-5 text-savia-terracotta" />
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-savia-terracotta">
            {stats.stockBajo}
          </p>
          <p className="mt-1 text-xs text-savia-muted">
            Arreglos que requieren reposición
          </p>
        </div>

        <div className="rounded-2xl border border-savia-border bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-savia-muted">
              Entregados
            </span>
            <CheckCircle2 className="h-5 w-5 text-savia-sage" />
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-savia-sage">
            {stats.pedidosEntregados}
          </p>
          <p className="mt-1 text-xs text-savia-muted">
            Pedidos completados con éxito
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-savia-border pb-4">
        <div className="inline-flex rounded-full border border-savia-border bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab('arreglos')}
            className={`rounded-full px-5 py-2 text-xs font-medium transition ${
              activeTab === 'arreglos'
                ? 'bg-savia-sage text-savia-cream'
                : 'text-savia-muted hover:text-savia-charcoal'
            }`}
          >
            Arreglos Florales ({arreglos.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pedidos')}
            className={`rounded-full px-5 py-2 text-xs font-medium transition ${
              activeTab === 'pedidos'
                ? 'bg-savia-sage text-savia-cream'
                : 'text-savia-muted hover:text-savia-charcoal'
            }`}
          >
            Pedidos ({pedidos.length})
          </button>
        </div>

        {activeTab === 'arreglos' ? (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-savia-muted" />
            <input
              type="search"
              value={searchArreglo}
              onChange={(e) => setSearchArreglo(e.target.value)}
              placeholder="Filtrar arreglo o categoría..."
              className="w-full rounded-full border border-savia-border bg-white py-2 pl-10 pr-4 text-xs outline-none transition focus:border-savia-sage"
            />
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {['Todos', ...ESTADOS_PEDIDO].map((est) => (
              <button
                key={est}
                type="button"
                onClick={() => setFiltroEstadoPedido(est)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  filtroEstadoPedido === est
                    ? 'bg-savia-charcoal text-savia-cream'
                    : 'border border-savia-border bg-white text-savia-muted hover:text-savia-charcoal'
                }`}
              >
                {est}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Content Card */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-savia-border bg-white shadow-soft">
        {loading ? (
          <AdminTableSkeleton rows={5} />
        ) : activeTab === 'arreglos' ? (
          filteredArreglos.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-serif text-2xl text-savia-charcoal">
                No hay arreglos registrados
              </p>
              <p className="mt-1 text-sm text-savia-muted">
                Crea tu primer arreglo floral usando el botón “Nuevo arreglo”.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-savia-border bg-savia-cream/80 text-[11px] uppercase tracking-[0.16em] text-savia-muted">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Arreglo</th>
                    <th className="px-6 py-4 font-semibold">Categoría</th>
                    <th className="px-6 py-4 font-semibold">Precio</th>
                    <th className="px-6 py-4 font-semibold">Stock</th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-savia-border/70">
                  {filteredArreglos.map((item) => {
                    const isLow = item.stock <= 3;
                    return (
                      <tr
                        key={item.id}
                        className="transition hover:bg-savia-cream/50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={item.imagen_url || FALLBACK_THUMB}
                              alt={item.nombre}
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_THUMB;
                              }}
                              className="h-12 w-12 rounded-xl border border-savia-border object-cover"
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-savia-charcoal">
                                  {item.nombre}
                                </span>
                                {item.destacado && (
                                  <span className="rounded-full bg-savia-sage-soft px-2 py-0.5 text-[10px] font-medium text-savia-sage">
                                    Destacado
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-savia-muted">
                                {item.descripcion}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs text-savia-muted">
                          {item.categoria}
                        </td>
                        <td className="px-6 py-4 font-medium text-savia-charcoal">
                          {formatPrecioMXN(item.precio)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${
                              item.stock === 0
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : isLow
                                  ? 'border-savia-terracotta/30 bg-savia-terracotta-soft text-savia-terracotta'
                                  : 'border-savia-sage/20 bg-savia-sage-soft text-savia-sage'
                            }`}
                          >
                            {item.stock} uds.
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingArreglo(item);
                                setArrangementModalOpen(true);
                              }}
                              title="Editar arreglo"
                              className="rounded-lg border border-savia-border bg-white p-2 text-savia-charcoal transition hover:border-savia-sage hover:text-savia-sage"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmTarget({ type: 'arreglo', item })
                              }
                              title="Eliminar arreglo"
                              className="rounded-lg border border-savia-border bg-white p-2 text-savia-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : filteredPedidos.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-serif text-2xl text-savia-charcoal">
              No hay pedidos en esta vista
            </p>
            <p className="mt-1 text-sm text-savia-muted">
              Los pedidos enviados desde la tienda pública aparecerán aquí al
              instante.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-savia-border/80">
            {filteredPedidos.map((pedido) => (
              <div
                key={pedido.id}
                className="flex flex-col justify-between gap-5 p-6 transition hover:bg-savia-cream/40 lg:flex-row lg:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-serif text-2xl font-medium text-savia-charcoal">
                      {pedido.cliente_nombre}
                    </h3>
                    <span
                      className={`rounded-full border px-3 py-0.5 text-xs font-medium ${
                        ESTADO_BADGE[pedido.estado] ||
                        'border-savia-border bg-savia-sand text-savia-charcoal'
                      }`}
                    >
                      {pedido.estado}
                    </span>
                    <span className="rounded-full bg-savia-sand px-3 py-0.5 text-xs font-medium text-savia-charcoal">
                      {pedido.cantidad} × {pedido.arreglo_nombre}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-savia-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-savia-terracotta" />
                      Entrega: {pedido.fecha_entrega}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-savia-sage" />
                      {pedido.cliente_telefono}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-savia-sage" />
                      {pedido.cliente_email}
                    </span>
                  </div>

                  <p className="flex items-start gap-1.5 text-xs text-savia-charcoal/85">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-savia-terracotta" />
                    <span>{pedido.direccion_entrega}</span>
                  </p>

                  {pedido.notas && (
                    <p className="rounded-xl bg-savia-cream px-3.5 py-2 text-xs italic text-savia-muted">
                      “{pedido.notas}”
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <select
                    aria-label="Cambiar estado del pedido"
                    value={pedido.estado}
                    disabled={updatingPedidoId === pedido.id}
                    onChange={(e) =>
                      handleChangeEstado(pedido.id, e.target.value)
                    }
                    className="rounded-full border border-savia-border bg-white px-4 py-2 text-xs font-medium text-savia-charcoal outline-none transition focus:border-savia-sage disabled:opacity-50"
                  >
                    {ESTADOS_PEDIDO.map((est) => (
                      <option key={est} value={est}>
                        {est}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      setConfirmTarget({ type: 'pedido', item: pedido })
                    }
                    title="Eliminar pedido"
                    className="rounded-full border border-savia-border bg-white p-2.5 text-savia-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Crear / Editar Arreglo */}
      <ArrangementModal
        open={arrangementModalOpen}
        onClose={() => {
          setArrangementModalOpen(false);
          setEditingArreglo(null);
        }}
        initialData={editingArreglo}
        onSubmit={handleSaveArreglo}
        submitting={savingArreglo}
      />

      {/* Modal Confirmación Eliminación */}
      <ConfirmModal
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.type === 'arreglo'
            ? 'Eliminar arreglo floral'
            : 'Eliminar pedido'
        }
        description={
          confirmTarget?.type === 'arreglo'
            ? `¿Seguro que deseas eliminar "${confirmTarget.item.nombre}" del catálogo? Esta acción es permanente.`
            : `¿Seguro que deseas eliminar el pedido de ${confirmTarget?.item?.cliente_nombre}?`
        }
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
