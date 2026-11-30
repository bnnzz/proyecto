import jwt from 'jsonwebtoken';

export const JWT_SECRET =
  process.env.JWT_SECRET?.trim() ||
  'savia_atelier_dev_fallback_secret_2026_no_usar_en_produccion';

export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN?.trim() || '8h';

export function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'No autorizado',
      detalle:
        'Se requiere un token de autenticación válido en el header Authorization: Bearer <token>.',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      error: 'No autorizado',
      detalle: 'El token de autenticación está vacío.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.usuario = decoded;
    return next();
  } catch (err) {
    const esExpirado = err?.name === 'TokenExpiredError';
    return res.status(401).json({
      error: esExpirado ? 'Sesión expirada' : 'Token inválido',
      detalle: esExpirado
        ? 'Tu sesión ha expirado. Inicia sesión nuevamente.'
        : 'El token proporcionado no es válido.',
    });
  }
}
