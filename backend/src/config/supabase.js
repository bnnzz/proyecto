import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseKey = process.env.SUPABASE_KEY?.trim();

const isConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseKey) &&
  !supabaseUrl.includes('TU-PROYECTO-ID') &&
  !supabaseKey.includes('tu-clave-de-supabase');

export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

export function assertSupabaseConfigured(res) {
  if (!supabase) {
    res.status(500).json({
      error: 'Base de datos no configurada',
      detalle:
        'Configura SUPABASE_URL y SUPABASE_KEY en backend/.env y reinicia el servidor Express.',
    });
    return false;
  }
  return true;
}

export { isConfigured as isSupabaseConfigured };
