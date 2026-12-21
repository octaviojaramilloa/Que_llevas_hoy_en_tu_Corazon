import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Cliente de Supabase con la clave PÚBLICA (publishable). Solo puede hacer lo que permiten las
 * reglas RLS: leer el contenido de estudio. Se usa en el servidor para leer ese contenido con el
 * mínimo permiso necesario (nunca con la clave secreta).
 *
 * Se crea uno nuevo en cada lectura a propósito: las funciones con "use cache" no pueden compartir
 * objetos con promesas pendientes (el cliente prepara la sesión al crearse), o la compilación se
 * queda esperando.
 */
export function obtenerClientePublico(): SupabaseClient<Database> {
  const url = process.env.SUPABASE_URL;
  const clavePublica = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clavePublica) {
    throw new Error(
      "Falta configurar la base de datos (SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY en .env).",
    );
  }
  return createClient<Database>(url, clavePublica, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
