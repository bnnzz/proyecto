import { Link } from 'react-router-dom';
import { Flower2, MapPin, Clock, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-savia-border bg-savia-sand/60">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <Flower2 className="h-5 w-5 text-savia-sage" />
              <span className="font-serif text-2xl font-semibold tracking-[0.06em]">
                SAVIA
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-savia-muted">
              Atelier floral de autor y taller botánico. Composiciones de
              temporada diseñadas a mano con flores frescas y cerámica local.
            </p>
          </div>

          <div className="space-y-2.5 text-sm text-savia-muted">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-savia-charcoal">
              Visita el Taller
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-savia-terracotta" />
              Calle Orizaba 118, Roma Norte, CDMX
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-savia-terracotta" />
              Mar – Sáb · 10:00 a 19:00 hrs
            </p>
            <p className="flex items-center gap-2">
              <Instagram className="h-4 w-4 text-savia-terracotta" />
              @savia.atelierfloral
            </p>
          </div>

          <div className="flex flex-col justify-between md:items-end">
            <div className="space-y-2 md:text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-savia-charcoal">
                Accesos
              </p>
              <div className="flex flex-wrap gap-4 text-sm text-savia-muted md:justify-end">
                <a href="#catalogo" className="transition hover:text-savia-sage">
                  Catálogo
                </a>
                <Link to="/admin" className="transition hover:text-savia-sage">
                  Panel Administrativo
                </Link>
              </div>
            </div>
            <p className="mt-6 text-xs text-savia-muted">
              © {new Date().getFullYear()} Savia — Atelier Floral & Taller Botánico.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
