import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export type ClienteServidor = SupabaseClient<Database>;

let cliente: ClienteServidor | null | undefined;

/**
 * Cliente de Supabase con la clave secreta. Solo existe en el servidor ("server-only" impide que
 * este archivo llegue al navegador). Devuelve null si faltan las variables, para que la app siga
 * funcionando en desarrollo con el respaldo en memoria.
 */
export function obtenerClienteServidor(): ClienteServidor | null {
  if (cliente !== undefined) return cliente;
  const url = process.env.SUPABASE_URL;
  const claveSecreta = process.env.SUPABASE_SECRET_KEY;
  cliente =
    url && claveSecreta
      ? createClient<Database>(url, claveSecreta, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null;
  return cliente;
}
