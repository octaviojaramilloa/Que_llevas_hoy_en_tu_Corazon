import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

/**
 * Cliente de Supabase que actúa EN NOMBRE de la persona con sesión: usa la clave pública y la
 * sesión guardada en las cookies, así que las reglas RLS le dejan ver y cambiar solo lo suyo.
 * Vive solo en el servidor; el navegador nunca recibe una clave.
 *
 * Se crea uno por petición (cada petición tiene sus propias cookies).
 */
export async function obtenerClienteSesion() {
  const url = process.env.SUPABASE_URL;
  const clavePublica = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clavePublica) {
    throw new Error("Falta configurar SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY en .env.");
  }
  const almacen = await cookies();
  return createServerClient<Database>(url, clavePublica, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll(porGuardar) {
        try {
          for (const { name, value, options } of porGuardar) almacen.set(name, value, options);
        } catch {
          // Desde una pantalla (Server Component) no se pueden escribir cookies. No pasa nada:
          // el proxy renueva la sesión antes de que llegue la pantalla.
        }
      },
    },
  });
}
