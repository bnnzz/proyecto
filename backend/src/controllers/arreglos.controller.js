import { supabase, assertSupabaseConfigured } from '../config/supabase.js';

const CATEGORIAS_VALIDAS = [
  'Ramos de Autor',
  'Centros de Mesa',
  'Botánica Seca',
  'Eventos & Bodas',
  'Orquídeas & Macetas',
];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validarArregloPayload(body) {
  const errores = [];
  const { nombre, descripcion, categoria, precio, stock, imagen_url, destacado } =
    body ?? {};

  if (!nombre || typeof nombre !== 'string' || nombre.trim().length < 2) {
    errores.push('El nombre es obligatorio y debe tener al menos 2 caracteres.');
  }

  if (
    !descripcion ||
    typeof descripcion !== 'string' ||
    descripcion.trim().length < 5
  ) {
    errores.push(
      'La descripción es obligatoria y debe tener al menos 5 caracteres.'
    );
  }

  if (!categoria || !CATEGORIAS_VALIDAS.includes(categoria)) {
    errores.push(
      `La categoría debe ser una de: ${CATEGORIAS_VALIDAS.join(', ')}.`
    );
  }

  const precioNum = Number(precio);
  if (precio === undefined || precio === '' || Number.isNaN(precioNum) || precioNum < 0) {
    errores.push('El precio debe ser un número mayor o igual a 0.');
  }

  const stockNum = Number(stock);
  if (
    stock === undefined ||
    stock === '' ||
    !Number.isInteger(stockNum) ||
    stockNum < 0
  ) {
    errores.push('El stock debe ser un número entero mayor o igual a 0.');
  }

  if (imagen_url && typeof imagen_url === 'string' && imagen_url.trim() !== '') {
    try {
      new URL(imagen_url.trim());
    } catch {
      errores.push('La URL de imagen no tiene un formato válido.');
    }
  }

  if (errores.length > 0) {
    return { errores };
  }

  return {
    data: {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      categoria,
      precio: Number(precioNum.toFixed(2)),
      stock: stockNum,
      imagen_url: imagen_url?.trim() || null,
      destacado: Boolean(destacado),
    },
  };
}

// GET /api/arreglos
export async function listarArreglos(req, res) {
  if (!assertSupabaseConfigured(res)) return;

  try {
    const { categoria, buscar } = req.query;

    let query = supabase
      .from('arreglos')
      .select('*')
      .order('destacado', { ascending: false })
      .order('created_at', { ascending: false });

    if (categoria && categoria !== 'Todos') {
      query = query.eq('categoria', categoria);
    }

    if (buscar && typeof buscar === 'string' && buscar.trim() !== '') {
      const term = buscar.trim().replace(/[%_]/g, '');
      query = query.or(`nombre.ilike.%${term}%,descripcion.ilike.%${term}%`);
    }

    const { data, error } = await query;

    if (error) {
      return res.status(500).json({
        error: 'Error al consultar arreglos en Supabase',
        detalle: error.message,
      });
    }

    return res.status(200).json({
      total: data.length,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Error interno al listar arreglos',
      detalle: err.message,
    });
  }
}

// GET /api/arreglos/:id
export async function obtenerArregloPorId(req, res) {
  if (!assertSupabaseConfigured(res)) return;

  const { id } = req.params;
  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      error: 'ID de arreglo inválido',
      detalle: 'El identificador debe tener formato UUID válido.',
    });
  }

  try {
    const { data, error } = await supabase
      .from('arreglos')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      return res.status(500).json({
        error: 'Error al obtener el arreglo',
        detalle: error.message,
      });
    }

    if (!data) {
      return res.status(404).json({
        error: 'Arreglo no encontrado',
      });
    }

    return res.status(200).json({ data });
  } catch (err) {
    return res.status(500).json({
      error: 'Error interno al obtener el arreglo',
      detalle: err.message,
    });
  }
}

// POST /api/arreglos
export async function crearArreglo(req, res) {
  if (!assertSupabaseConfigured(res)) return;

  const validacion = validarArregloPayload(req.body);
  if (validacion.errores) {
    return res.status(400).json({
      error: 'Datos inválidos para crear el arreglo',
      detalles: validacion.errores,
    });
  }

  try {
    const { data, error } = await supabase
      .from('arreglos')
      .insert([validacion.data])
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        error: 'No se pudo guardar el arreglo en Supabase',
        detalle: error.message,
      });
    }

    return res.status(201).json({
      mensaje: 'Arreglo floral creado correctamente',
      data,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Error interno al crear el arreglo',
      detalle: err.message,
    });
  }
}

// PUT /api/arreglos/:id
export async function actualizarArreglo(req, res) {
  if (!assertSupabaseConfigured(res)) return;

  const { id } = req.params;
  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      error: 'ID de arreglo inválido',
      detalle: 'El identificador debe tener formato UUID válido.',
    });
  }

  const validacion = validarArregloPayload(req.body);
  if (validacion.errores) {
    return res.status(400).json({
      error: 'Datos inválidos para actualizar el arreglo',
      detalles: validacion.errores,
    });
  }

  try {
    const { data, error } = await supabase
      .from('arreglos')
      .update(validacion.data)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      return res.status(500).json({
        error: 'No se pudo actualizar el arreglo en Supabase',
        detalle: error.message,
      });
    }

    if (!data) {
      return res.status(404).json({
        error: 'Arreglo no encontrado',
      });
    }

    return res.status(200).json({
      mensaje: 'Arreglo floral actualizado correctamente',
      data,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Error interno al actualizar el arreglo',
      detalle: err.message,
    });
  }
}

// DELETE /api/arreglos/:id
export async function eliminarArreglo(req, res) {
  if (!assertSupabaseConfigured(res)) return;

  const { id } = req.params;
  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      error: 'ID de arreglo inválido',
      detalle: 'El identificador debe tener formato UUID válido.',
    });
  }

  try {
    const { data, error } = await supabase
      .from('arreglos')
      .delete()
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      return res.status(500).json({
        error: 'No se pudo eliminar el arreglo en Supabase',
        detalle: error.message,
      });
    }

    if (!data) {
      return res.status(404).json({
        error: 'Arreglo no encontrado',
      });
    }

    return res.status(200).json({
      mensaje: 'Arreglo floral eliminado correctamente',
      data,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Error interno al eliminar el arreglo',
      detalle: err.message,
    });
  }
}
