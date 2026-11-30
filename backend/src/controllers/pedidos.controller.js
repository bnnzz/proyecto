import { supabase, assertSupabaseConfigured } from '../config/supabase.js';

const ESTADOS_VALIDOS = ['Pendiente', 'En preparación', 'Entregado'];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function validarPedidoPayload(body) {
  const errores = [];
  const {
    cliente_nombre,
    cliente_email,
    cliente_telefono,
    arreglo_id,
    arreglo_nombre,
    cantidad,
    fecha_entrega,
    direccion_entrega,
    notas,
  } = body ?? {};

  if (
    !cliente_nombre ||
    typeof cliente_nombre !== 'string' ||
    cliente_nombre.trim().length < 2
  ) {
    errores.push('El nombre del cliente es obligatorio (mínimo 2 caracteres).');
  }

  if (
    !cliente_email ||
    typeof cliente_email !== 'string' ||
    !EMAIL_REGEX.test(cliente_email.trim())
  ) {
    errores.push('Ingresa un correo electrónico válido.');
  }

  if (
    !cliente_telefono ||
    typeof cliente_telefono !== 'string' ||
    cliente_telefono.trim().length < 7
  ) {
    errores.push('El teléfono de contacto es obligatorio (mínimo 7 dígitos).');
  }

  if (arreglo_id && !UUID_REGEX.test(arreglo_id)) {
    errores.push('El arreglo seleccionado no tiene un identificador válido.');
  }

  const cantidadNum = Number(cantidad ?? 1);
  if (!Number.isInteger(cantidadNum) || cantidadNum < 1 || cantidadNum > 50) {
    errores.push('La cantidad debe ser un entero entre 1 y 50.');
  }

  if (
    !fecha_entrega ||
    typeof fecha_entrega !== 'string' ||
    !DATE_REGEX.test(fecha_entrega.trim())
  ) {
    errores.push('La fecha de entrega es obligatoria (formato YYYY-MM-DD).');
  }

  if (
    !direccion_entrega ||
    typeof direccion_entrega !== 'string' ||
    direccion_entrega.trim().length < 6
  ) {
    errores.push(
      'La dirección de entrega es obligatoria (mínimo 6 caracteres).'
    );
  }

  if (errores.length > 0) {
    return { errores };
  }

  return {
    data: {
      cliente_nombre: cliente_nombre.trim(),
      cliente_email: cliente_email.trim().toLowerCase(),
      cliente_telefono: cliente_telefono.trim(),
      arreglo_id: arreglo_id || null,
      arreglo_nombre: arreglo_nombre?.trim() || 'Pedido Personalizado',
      cantidad: cantidadNum,
      fecha_entrega: fecha_entrega.trim(),
      direccion_entrega: direccion_entrega.trim(),
      notas: notas?.trim() || '',
      estado: 'Pendiente',
    },
  };
}

// GET /api/pedidos
export async function listarPedidos(req, res) {
  if (!assertSupabaseConfigured(res)) return;

  try {
    const { estado } = req.query;

    let query = supabase
      .from('pedidos')
      .select('*')
      .order('created_at', { ascending: false });

    if (estado && estado !== 'Todos') {
      if (!ESTADOS_VALIDOS.includes(estado)) {
        return res.status(400).json({
          error: `Estado de filtro inválido. Valores permitidos: ${ESTADOS_VALIDOS.join(', ')}`,
        });
      }
      query = query.eq('estado', estado);
    }

    const { data, error } = await query;

    if (error) {
      return res.status(500).json({
        error: 'Error al consultar pedidos en Supabase',
        detalle: error.message,
      });
    }

    return res.status(200).json({
      total: data.length,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Error interno al listar pedidos',
      detalle: err.message,
    });
  }
}

// POST /api/pedidos
export async function crearPedido(req, res) {
  if (!assertSupabaseConfigured(res)) return;

  const validacion = validarPedidoPayload(req.body);
  if (validacion.errores) {
    return res.status(400).json({
      error: 'Datos inválidos para registrar el pedido',
      detalles: validacion.errores,
    });
  }

  try {
    const payload = { ...validacion.data };

    // Si el cliente seleccionó un arreglo del catálogo, verificamos que exista
    if (payload.arreglo_id) {
      const { data: arreglo, error: arregloError } = await supabase
        .from('arreglos')
        .select('id, nombre')
        .eq('id', payload.arreglo_id)
        .maybeSingle();

      if (arregloError) {
        return res.status(500).json({
          error: 'Error al validar el arreglo seleccionado',
          detalle: arregloError.message,
        });
      }

      if (!arreglo) {
        return res.status(404).json({
          error: 'El arreglo floral seleccionado ya no existe en el catálogo',
        });
      }

      payload.arreglo_nombre = arreglo.nombre;
    }

    const { data, error } = await supabase
      .from('pedidos')
      .insert([payload])
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        error: 'No se pudo registrar el pedido en Supabase',
        detalle: error.message,
      });
    }

    return res.status(201).json({
      mensaje: 'Pedido registrado con éxito. Nuestro taller te contactará pronto.',
      data,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Error interno al crear el pedido',
      detalle: err.message,
    });
  }
}

// PUT / PATCH /api/pedidos/:id
export async function actualizarEstadoPedido(req, res) {
  if (!assertSupabaseConfigured(res)) return;

  const { id } = req.params;
  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      error: 'ID de pedido inválido',
      detalle: 'El identificador debe tener formato UUID válido.',
    });
  }

  const { estado } = req.body ?? {};
  if (!estado || !ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({
      error: 'Estado de pedido inválido',
      detalles: [
        `El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}.`,
      ],
    });
  }

  try {
    const { data, error } = await supabase
      .from('pedidos')
      .update({ estado })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      return res.status(500).json({
        error: 'No se pudo actualizar el estado del pedido',
        detalle: error.message,
      });
    }

    if (!data) {
      return res.status(404).json({
        error: 'Pedido no encontrado',
      });
    }

    return res.status(200).json({
      mensaje: `Estado del pedido actualizado a "${estado}"`,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Error interno al actualizar el pedido',
      detalle: err.message,
    });
  }
}

// DELETE /api/pedidos/:id
export async function eliminarPedido(req, res) {
  if (!assertSupabaseConfigured(res)) return;

  const { id } = req.params;
  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      error: 'ID de pedido inválido',
      detalle: 'El identificador debe tener formato UUID válido.',
    });
  }

  try {
    const { data, error } = await supabase
      .from('pedidos')
      .delete()
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      return res.status(500).json({
        error: 'No se pudo eliminar el pedido en Supabase',
        detalle: error.message,
      });
    }

    if (!data) {
      return res.status(404).json({
        error: 'Pedido no encontrado',
      });
    }

    return res.status(200).json({
      mensaje: 'Pedido eliminado correctamente',
      data,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Error interno al eliminar el pedido',
      detalle: err.message,
    });
  }
}
