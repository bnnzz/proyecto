-- ============================================================================
-- Savia — Atelier Floral & Taller Botánico
-- Script adicional de Autenticación (Tabla `usuarios` + Admin Inicial)
-- Ejecutar en el SQL Editor de Supabase
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabla de usuarios administrativos
CREATE TABLE IF NOT EXISTS public.usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL CHECK (char_length(trim(nombre)) >= 2),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    rol TEXT NOT NULL DEFAULT 'admin' CHECK (rol IN ('admin', 'staff')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índice para búsqueda rápida por correo en el login
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON public.usuarios (email);

-- Nota académica: el backend Express controla el acceso a esta tabla.
ALTER TABLE public.usuarios DISABLE ROW LEVEL SECURITY;

-- 2. Usuario administrador inicial
-- Correo:     admin@savia.mx
-- Contraseña: SaviaAdmin2026!  (almacenada como hash bcryptjs con 10 rondas)
INSERT INTO public.usuarios (nombre, email, password_hash, rol)
VALUES (
    'Administrador Savia',
    'admin@savia.mx',
    '$2b$10$z21OoHxe2qqYPESXBNh.VOsmgXijjBVMzj6xH8whsDb9BPowVCmpO',
    'admin'
)
ON CONFLICT (email) DO NOTHING;
