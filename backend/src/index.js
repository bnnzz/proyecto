import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { isSupabaseConfigured } from './config/supabase.js';
import authRoutes from './routes/auth.routes.js';
import arreglosRoutes from './routes/arreglos.routes.js';
import pedidosRoutes from './routes/pedidos.routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Configuración CORS explícita para el frontend Vite y herramientas de prueba
app.use(
  cors({
    origin: [FRONTEND_URL, 'http://127.0.0.1:5173', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));

// Logger ligero para depuración en terminal
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`[API] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
  });
  next();
});

// Endpoint de salud
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    servicio: 'Savia Atelier Floral API',
    supabaseConfigurado: isSupabaseConfigured,
    timestamp: new Date().toISOString(),
  });
});

// Rutas REST principales
app.use('/api/auth', authRoutes);
app.use('/api/arreglos', arreglosRoutes);
app.use('/api/pedidos', pedidosRoutes);

// Manejo de rutas inexistentes (404)
app.use('/api', (_req, res) => {
  res.status(404).json({
    error: 'Ruta de API no encontrada',
  });
});

// Manejo de JSON mal formado y errores globales
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Cuerpo JSON mal formado',
      detalle: err.message,
    });
  }

  console.error('[API ERROR]', err);
  return res.status(500).json({
    error: 'Error interno del servidor',
    detalle: err?.message || 'Error inesperado',
  });
});

app.listen(PORT, () => {
  console.log(`\n🌿 Savia API corriendo en http://localhost:${PORT}`);
  console.log(`   CORS habilitado para: ${FRONTEND_URL}`);
  if (!isSupabaseConfigured) {
    console.warn(
      '   ⚠️  Supabase aún no configurado: crea backend/.env con SUPABASE_URL y SUPABASE_KEY.'
    );
  } else {
    console.log('   ✓ Cliente Supabase inicializado desde .env');
  }
});
