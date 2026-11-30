-- ============================================================================
-- Savia — Atelier Floral & Taller Botánico
-- Esquema PostgreSQL para Supabase (SQL Editor)
-- ============================================================================

-- Extensión para generación de UUIDs (habilitada por defecto en Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Tabla: arreglos
-- Catálogo de arreglos florales y piezas botánicas de autor
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.arreglos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL CHECK (char_length(trim(nombre)) >= 2),
    descripcion TEXT NOT NULL CHECK (char_length(trim(descripcion)) >= 5),
    categoria TEXT NOT NULL CHECK (
        categoria IN (
            'Ramos de Autor',
            'Centros de Mesa',
            'Botánica Seca',
            'Eventos & Bodas',
            'Orquídeas & Macetas'
        )
    ),
    precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    imagen_url TEXT,
    destacado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. Tabla: pedidos
-- Solicitudes de clientes y pedidos personalizados
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pedidos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_nombre TEXT NOT NULL CHECK (char_length(trim(cliente_nombre)) >= 2),
    cliente_email TEXT NOT NULL,
    cliente_telefono TEXT NOT NULL,
    arreglo_id UUID REFERENCES public.arreglos(id) ON DELETE SET NULL,
    arreglo_nombre TEXT NOT NULL DEFAULT 'Pedido Personalizado',
    cantidad INTEGER NOT NULL DEFAULT 1 CHECK (cantidad >= 1),
    fecha_entrega DATE NOT NULL,
    direccion_entrega TEXT NOT NULL,
    notas TEXT DEFAULT '',
    estado TEXT NOT NULL DEFAULT 'Pendiente' CHECK (
        estado IN ('Pendiente', 'En preparación', 'Entregado')
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. Índices recomendados
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_arreglos_categoria ON public.arreglos (categoria);
CREATE INDEX IF NOT EXISTS idx_arreglos_stock ON public.arreglos (stock);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON public.pedidos (estado);
CREATE INDEX IF NOT EXISTS idx_pedidos_fecha_entrega ON public.pedidos (fecha_entrega);

-- ----------------------------------------------------------------------------
-- 4. Trigger automático para updated_at
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_arreglos_updated_at ON public.arreglos;
CREATE TRIGGER trg_arreglos_updated_at
BEFORE UPDATE ON public.arreglos
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_pedidos_updated_at ON public.pedidos;
CREATE TRIGGER trg_pedidos_updated_at
BEFORE UPDATE ON public.pedidos
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Seguridad (RLS)
-- Nota académica: Toda la comunicación pasa exclusivamente por el backend
-- Express. Desactivamos RLS para facilitar pruebas con anon/service key en
-- entorno local. En producción, usa SUPABASE_SERVICE_ROLE_KEY en el backend
-- y habilita RLS con políticas estrictas.
-- ----------------------------------------------------------------------------
ALTER TABLE public.arreglos DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos DISABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 6. Datos Semilla (6 arreglos florales realistas + 3 pedidos de ejemplo)
-- ----------------------------------------------------------------------------
INSERT INTO public.arreglos (nombre, descripcion, categoria, precio, stock, imagen_url, destacado)
VALUES
(
    'Bruma de Salvia',
    'Composición silvestre en tonos crema y verde grisáceo con rosas de jardín David Austin, eucalipto cinerea, astrantia blanca y tallos de olivo fresco envueltos en lino crudo.',
    'Ramos de Autor',
    1250.00,
    8,
    'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?auto=format&fit=crop&w=900&q=80',
    TRUE
),
(
    'Atardecer en Oaxaca',
    'Ramo escultórico de paleta cálida con dalias terracota, ranúnculos melocotón, amaranthus colgante y follaje cobrizo de temporada.',
    'Ramos de Autor',
    1480.00,
    5,
    'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80',
    TRUE
),
(
    'Mesa Botánica No. 04',
    'Centro de mesa bajo en cerámica artesanal mate con hortensias verdes, anémonas blancas, ruscus italiano y ramas orgánicas de romero aromático.',
    'Centros de Mesa',
    1890.00,
    2,
    'https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?auto=format&fit=crop&w=900&q=80',
    TRUE
),
(
    'Herbario de Invierno',
    'Arreglo perdurable de botánica preservada con lunaria traslúcida, pampas beige, cardo azul seco y eucalipto estabilizado en vasija de barro ahumado.',
    'Botánica Seca',
    980.00,
    11,
    'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=900&q=80',
    FALSE
),
(
    'Orquídea Phalaenopsis Alba',
    'Doble vara de orquídea blanca de floración prolongada montada sobre maceta de piedra volcánica con musgo vivo y tutor de bambú natural.',
    'Orquídeas & Macetas',
    1650.00,
    2,
    'https://images.unsplash.com/photo-1566907225472-514215c9e5cd?auto=format&fit=crop&w=900&q=80',
    FALSE
),
(
    'Editorial Nupcial Magnolia',
    'Diseño floral de alta costura para ceremonias íntimas: peonías marfil, tulipanes franceses, jazmín trepador y listones de seda teñida a mano.',
    'Eventos & Bodas',
    3400.00,
    1,
    'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
    TRUE
);

INSERT INTO public.pedidos (
    cliente_nombre,
    cliente_email,
    cliente_telefono,
    arreglo_id,
    arreglo_nombre,
    cantidad,
    fecha_entrega,
    direccion_entrega,
    notas,
    estado
)
VALUES
(
    'Mariana Valdés',
    'mariana.valdes@ejemplo.mx',
    '55 4128 9034',
    (SELECT id FROM public.arreglos WHERE nombre = 'Bruma de Salvia' LIMIT 1),
    'Bruma de Salvia',
    1,
    CURRENT_DATE + INTERVAL '2 days',
    'Calle Colima 214, Col. Roma Norte, CDMX',
    'Tarjeta manuscrita: "Feliz aniversario, gracias por estos cinco años."',
    'Pendiente'
),
(
    'Estudio Arquitectura Nómada',
    'hola@estudiomomada.mx',
    '55 8392 1104',
    (SELECT id FROM public.arreglos WHERE nombre = 'Mesa Botánica No. 04' LIMIT 1),
    'Mesa Botánica No. 04',
    2,
    CURRENT_DATE + INTERVAL '1 day',
    'Av. Ámsterdam 180, Hipódromo Condesa, CDMX',
    'Entregar antes de las 11:00 AM en recepción para cena de inauguración.',
    'En preparación'
),
(
    'Camila Orozco',
    'camila.orozco@ejemplo.mx',
    '55 2901 6671',
    NULL,
    'Pedido Personalizado',
    1,
    CURRENT_DATE - INTERVAL '1 day',
    'Monte Líbano 445, Lomas de Chapultepec, CDMX',
    'Ramo silvestre con paleta terracota y sin lirios por alergia.',
    'Entregado'
);

-- ----------------------------------------------------------------------------
-- 7. Tabla: usuarios (Autenticación del Panel Administrativo)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL CHECK (char_length(trim(nombre)) >= 2),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    rol TEXT NOT NULL DEFAULT 'admin' CHECK (rol IN ('admin', 'staff')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usuarios_email ON public.usuarios (email);
ALTER TABLE public.usuarios DISABLE ROW LEVEL SECURITY;

-- Administrador por defecto: admin@savia.mx / SaviaAdmin2026! (hash bcryptjs)
INSERT INTO public.usuarios (nombre, email, password_hash, rol)
VALUES (
    'Administrador Savia',
    'admin@savia.mx',
    '$2b$10$z21OoHxe2qqYPESXBNh.VOsmgXijjBVMzj6xH8whsDb9BPowVCmpO',
    'admin'
)
ON CONFLICT (email) DO NOTHING;
