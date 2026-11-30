import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Sparkles,
  Leaf,
  Truck,
  HeartHandshake,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  Flower2,
} from 'lucide-react';
import { CATEGORIAS, fetchArreglos, formatPrecioMXN } from '../services/api';
import { CatalogSkeleton } from '../components/Skeletons';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=900&q=80';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=1200&q=85';

export default function HomePage({ onOpenOrderModal, onCatalogLoaded }) {
  const [arreglos, setArreglos] = useState([]);
  const [categoria, setCategoria] = useState('Todos');
  const [buscar, setBuscar] = useState('');
  const [debouncedBuscar, setDebouncedBuscar] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedBuscar(buscar), 280);
    return () => clearTimeout(timer);
  }, [buscar]);

  const loadArreglos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchArreglos({
        categoria,
        buscar: debouncedBuscar,
      });
      const list = res.data || [];
      setArreglos(list);
      if (categoria === 'Todos' && !debouncedBuscar) {
        onCatalogLoaded?.(list);
      }
    } catch (err) {
      setError(err.message || 'No se pudo cargar el catálogo floral.');
    } finally {
      setLoading(false);
    }
  }, [categoria, debouncedBuscar, onCatalogLoaded]);

  useEffect(() => {
    loadArreglos();
  }, [loadArreglos]);

  return (
    <div>
      {/* HERO EDITORIAL */}
      <section className="relative overflow-hidden border-b border-savia-border bg-savia-cream">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-savia-border bg-white px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-savia-sage">
              <Leaf className="h-3.5 w-3.5 text-savia-terracotta" />
              Atelier Floral & Taller Botánico
            </p>

            <h1 className="mt-6 font-serif text-5xl font-medium leading-[1.06] tracking-tight text-savia-charcoal sm:text-6xl lg:text-[4.25rem]">
              Botánica de autor,{' '}
              <span className="italic text-savia-sage">
                diseñada al ritmo
              </span>{' '}
              de cada estación.
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-savia-muted">
              Creamos ramos orgánicos, centros de mesa escultóricos y piezas de
              botánica preservada con flores cortadas cada mañana y cerámica
              hecha a mano.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="#catalogo"
                className="inline-flex items-center gap-2 rounded-full bg-savia-sage px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-savia-cream shadow-soft transition hover:bg-savia-sage-dark"
              >
                Explorar catálogo
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => onOpenOrderModal(null)}
                className="inline-flex items-center gap-2 rounded-full border border-savia-charcoal/20 bg-white px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-savia-charcoal transition hover:border-savia-sage hover:text-savia-sage"
              >
                <Sparkles className="h-3.5 w-3.5 text-savia-terracotta" />
                Pedido personalizado
              </button>
            </div>

            <div className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-savia-border pt-7">
              <div>
                <p className="font-serif text-3xl font-medium text-savia-charcoal">
                  100%
                </p>
                <p className="mt-0.5 text-xs text-savia-muted">
                  Flor local de temporada
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-medium text-savia-charcoal">
                  24h
                </p>
                <p className="mt-0.5 text-xs text-savia-muted">
                  Entrega programada
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-medium text-savia-charcoal">
                  A mano
                </p>
                <p className="mt-0.5 text-xs text-savia-muted">
                  Cada pieza es única
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg lg:ml-auto lg:mr-0">
              <div className="overflow-hidden rounded-[2rem] border border-savia-border bg-savia-sand p-3 shadow-editorial">
                <img
                  src={HERO_IMAGE}
                  alt="Arreglo floral de autor Savia Atelier"
                  className="aspect-[4/5] w-full rounded-[1.5rem] object-cover"
                />
              </div>

              <div className="absolute -bottom-5 -left-4 hidden max-w-[230px] rounded-2xl border border-savia-border bg-white/95 p-4 shadow-editorial backdrop-blur-sm sm:block">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-savia-terracotta">
                  Colección Actual
                </p>
                <p className="mt-1 font-serif text-xl font-medium text-savia-charcoal">
                  Edición Botánica Otoño–Invierno
                </p>
                <p className="mt-1 text-xs text-savia-muted">
                  Eucalipto, dalias terracota y rosas de jardín.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATÁLOGO DINÁMICO */}
      <section id="catalogo" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-savia-terracotta">
              Colección del Atelier
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-savia-charcoal sm:text-5xl">
              Catálogo Floral
            </h2>
          </div>

          {/* Buscador */}
          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-savia-muted" />
            <input
              type="search"
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
              placeholder="Buscar rosas, eucalipto, orquídea..."
              className="w-full rounded-full border border-savia-border bg-white py-2.5 pl-11 pr-4 text-sm text-savia-charcoal outline-none transition placeholder:text-savia-muted/70 focus:border-savia-sage"
            />
          </div>
        </div>

        {/* Filtros por categoría */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          {CATEGORIAS.map((cat) => {
            const active = categoria === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoria(cat)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  active
                    ? 'bg-savia-sage text-savia-cream shadow-soft'
                    : 'border border-savia-border bg-white text-savia-muted hover:border-savia-sage/40 hover:text-savia-charcoal'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Contenido del catálogo */}
        <div className="mt-10">
          {loading ? (
            <CatalogSkeleton count={6} />
          ) : error ? (
            <div className="rounded-3xl border border-red-200 bg-white p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-2xl font-medium text-savia-charcoal">
                No pudimos conectar con el catálogo
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-savia-muted">
                {error}
              </p>
              <button
                type="button"
                onClick={loadArreglos}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-savia-sage px-5 py-2.5 text-xs font-medium text-savia-cream transition hover:bg-savia-sage-dark"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reintentar
              </button>
            </div>
          ) : arreglos.length === 0 ? (
            <div className="rounded-3xl border border-savia-border bg-white p-12 text-center">
              <Flower2 className="mx-auto h-10 w-10 text-savia-muted/60" />
              <h3 className="mt-4 font-serif text-2xl font-medium text-savia-charcoal">
                Sin coincidencias en esta selección
              </h3>
              <p className="mt-2 text-sm text-savia-muted">
                Prueba otra categoría o solicita un arreglo totalmente a tu
                medida.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCategoria('Todos');
                    setBuscar('');
                  }}
                  className="rounded-full border border-savia-border px-5 py-2 text-xs font-medium text-savia-charcoal transition hover:bg-savia-sand"
                >
                  Ver todo el catálogo
                </button>
                <button
                  type="button"
                  onClick={() => onOpenOrderModal(null)}
                  className="rounded-full bg-savia-sage px-5 py-2 text-xs font-medium text-savia-cream transition hover:bg-savia-sage-dark"
                >
                  Crear pedido personalizado
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {arreglos.map((item) => {
                const stockBajo = item.stock > 0 && item.stock <= 3;
                const agotado = item.stock === 0;

                return (
                  <article
                    key={item.id}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-savia-border bg-white p-3 transition duration-300 hover:-translate-y-1 hover:shadow-editorial"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-savia-sand">
                      <img
                        src={item.imagen_url || FALLBACK_IMAGE}
                        alt={item.nombre}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        {item.destacado && (
                          <span className="rounded-full bg-savia-cream/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-savia-sage backdrop-blur-sm">
                            Destacado
                          </span>
                        )}
                        {stockBajo && (
                          <span className="rounded-full bg-savia-terracotta/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                            Últimas {item.stock}
                          </span>
                        )}
                        {agotado && (
                          <span className="rounded-full bg-savia-charcoal/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-savia-cream">
                            Bajo pedido
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-savia-terracotta">
                        {item.categoria}
                      </span>
                      <h3 className="mt-1 font-serif text-2xl font-medium text-savia-charcoal">
                        {item.nombre}
                      </h3>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-savia-muted">
                        {item.descripcion}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-savia-border/80 pt-4">
                        <div>
                          <span className="block text-[10px] uppercase tracking-widest text-savia-muted">
                            Precio
                          </span>
                          <span className="font-serif text-2xl font-semibold text-savia-charcoal">
                            {formatPrecioMXN(item.precio)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenOrderModal(item)}
                          className="rounded-full bg-savia-sage px-5 py-2.5 text-xs font-medium text-savia-cream transition hover:bg-savia-sage-dark"
                        >
                          Solicitar
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* EL TALLER */}
      <section id="taller" className="border-t border-savia-border bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-savia-terracotta">
              Filosofía del Atelier
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-savia-charcoal">
              Cada tallo elegido con intención
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-savia-border bg-savia-cream p-7">
              <Leaf className="h-6 w-6 text-savia-sage" />
              <h3 className="mt-4 font-serif text-2xl font-medium">
                Botánica de Temporada
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-savia-muted">
                Trabajamos con floricultores locales para garantizar frescura,
                aroma natural y una huella ecológica responsable.
              </p>
            </div>
            <div className="rounded-3xl border border-savia-border bg-savia-cream p-7">
              <HeartHandshake className="h-6 w-6 text-savia-terracotta" />
              <h3 className="mt-4 font-serif text-2xl font-medium">
                Diseño Personalizado
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-savia-muted">
                Adaptamos paletas de color, texturas y dedicatorias manuscritas
                para regalos, cenas íntimas y eventos editoriales.
              </p>
            </div>
            <div className="rounded-3xl border border-savia-border bg-savia-cream p-7">
              <Truck className="h-6 w-6 text-savia-sage" />
              <h3 className="mt-4 font-serif text-2xl font-medium">
                Entrega Cuidada
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-savia-muted">
                Cada arreglo viaja hidratado en envoltura de lino y papel
                algodón para llegar impecable a su destino.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
