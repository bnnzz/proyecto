import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { supabase, assertSupabaseConfigured } from '../config/supabase.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../middleware/auth.middleware.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/login
export async function login(req, res) {
  if (!assertSupabaseConfigured(res)) return;

  const { email, password } = req.body ?? {};
  const errores = [];

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errores.push('Ingresa un correo electrónico válido.');
  }
  if (!password || typeof password !== 'string' || password.length < 4) {
    errores.push('Ingresa tu contraseña.');
  }

  if (errores.length > 0) {
    return res.status(400).json({
      error: 'Datos de acceso incompletos o inválidos',
      detalles: errores,
    });
  }

  try {
    const emailNormalizado = email.trim().toLowerCase();

    const { data: usuario, error } = await supabase
      .from('usuarios')
      .select('id, nombre, email, password_hash, rol')
      .eq('email', emailNormalizado)
      .maybeSingle();

    if (error) {
      return res.status(500).json({
        error: 'Error al consultar usuarios en Supabase',
        detalle: error.message,
      });
    }

    if (!usuario) {
      return res.status(401).json({
        error: 'Credenciales incorrectas',
        detalle: 'El correo o la contraseña no coinciden con una cuenta válida.',
      });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password_hash);
    if (!passwordValido) {
      return res.status(401).json({
        error: 'Credenciales incorrectas',
        detalle: 'El correo o la contraseña no coinciden con una cuenta válida.',
      });
    }

    const payloadToken = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    };

    const token = jwt.sign(payloadToken, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    return res.status(200).json({
      mensaje: `Bienvenido, ${usuario.nombre}`,
      token,
      usuario: payloadToken,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Error interno durante el inicio de sesión',
      detalle: err.message,
    });
  }
}

// GET /api/auth/me (ruta protegida para validar sesión)
export function perfilActual(req, res) {
  return res.status(200).json({
    usuario: {
      id: req.usuario.id,
      nombre: req.usuario.nombre,
      email: req.usuario.email,
      rol: req.usuario.rol,
    },
  });
}
