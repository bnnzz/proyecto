import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { supabase, isSupabaseConfigured } from '../config/supabase.js';

const ADMIN_NOMBRE = process.env.ADMIN_NOMBRE || 'Administrador Savia';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@savia.mx').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'SaviaAdmin2026!';

async function seedAdmin() {
  if (!isSupabaseConfigured || !supabase) {
    console.error('❌ Configura SUPABASE_URL y SUPABASE_KEY en backend/.env primero.');
    process.exit(1);
  }

  const password_hash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const { data, error } = await supabase
    .from('usuarios')
    .upsert(
      [{ nombre: ADMIN_NOMBRE, email: ADMIN_EMAIL, password_hash, rol: 'admin' }],
      { onConflict: 'email' }
    )
    .select('id, nombre, email, rol')
    .single();

  if (error) {
    console.error('❌ Error al insertar administrador:', error.message);
    process.exit(1);
  }

  console.log('✓ Administrador listo en Supabase:', data);
}

seedAdmin();
