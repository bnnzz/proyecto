const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

const TOKEN_STORAGE_KEY = 'savia_admin_token';
const USER_STORAGE_KEY = 'savia_admin_user';

const unauthorizedListeners = new Set();

export function subscribeUnauthorized(callback) {
  unauthorizedListeners.add(callback);
  return () => unauthorizedListeners.delete(callback);
}

function notifyUnauthorized() {
  unauthorizedListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore listener errors
    }
  });
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(token, usuario) {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(usuario));
  } catch {
    // ignore storage quota errors
  }
}

export function clearStoredAuth() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export const CATEGORIAS = [
  'Todos',
  'Ramos de Autor',
  'Centros de Mesa',
  'Botánica Seca',
  'Eventos & Bodas',
  'Orquídeas & Macetas',
];

export const CATEGORIAS_ARREGLO = CATEGORIAS.filter((c) => c !== 'Todos');

export const ESTADOS_PEDIDO = ['Pendiente', 'En preparación', 'Entregado'];

async function request(endpoint, { auth = false, ...options } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (response.status === 401 && auth) {
    clearStoredAuth();
    notifyUnauthorized();
  }

  if (!response.ok) {
    const message =
      payload?.detalles?.join(' ') ||
      payload?.detalle ||
      payload?.error ||
      `Error HTTP ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}

// ============================================================================
// AUTENTICACIÓN — POST /api/auth/login (pública)
// ============================================================================

export function loginAdmin({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

// ============================================================================
// ARREGLOS FLORALES — GET (pública) | POST / PUT / DELETE (protegidas)
// ============================================================================

export function fetchArreglos({ categoria = 'Todos', buscar = '' } = {}) {
  const params = new URLSearchParams();
  if (categoria && categoria !== 'Todos') params.set('categoria', categoria);
  if (buscar && buscar.trim()) params.set('buscar', buscar.trim());
  const qs = params.toString();
  return request(`/arreglos${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export function createArreglo(data) {
  return request('/arreglos', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(data),
  });
}

export function updateArreglo(id, data) {
  return request(`/arreglos/${id}`, {
    method: 'PUT',
    auth: true,
    body: JSON.stringify(data),
  });
}

export function deleteArreglo(id) {
  return request(`/arreglos/${id}`, {
    method: 'DELETE',
    auth: true,
  });
}

// ============================================================================
// PEDIDOS — POST (pública) | GET / PUT / DELETE (protegidas)
// ============================================================================

export function fetchPedidos({ estado = 'Todos' } = {}) {
  const params = new URLSearchParams();
  if (estado && estado !== 'Todos') params.set('estado', estado);
  const qs = params.toString();
  return request(`/pedidos${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    auth: true,
  });
}

export function createPedido(data) {
  return request('/pedidos', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateEstadoPedido(id, estado) {
  return request(`/pedidos/${id}`, {
    method: 'PUT',
    auth: true,
    body: JSON.stringify({ estado }),
  });
}

export function deletePedido(id) {
  return request(`/pedidos/${id}`, {
    method: 'DELETE',
    auth: true,
  });
}

export function formatPrecioMXN(valor) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(valor || 0));
}
