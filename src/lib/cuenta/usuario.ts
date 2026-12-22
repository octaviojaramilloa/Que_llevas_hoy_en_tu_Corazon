import "server-only";
import { cache } from "react";
import { obtenerClienteSesion } from "@/lib/supabase/sesion";
import type { Database } from "@/types/database";

// Capa de acceso a los datos de la cuenta. Todo lo que pide "quién es la persona" pasa por aquí,
// y cada acción del servidor lo vuelve a comprobar (no confía en lo que mande el navegador).

export interface Usuario {
  id: string;
  correo: string;
}

export type Perfil = Database["public"]["Tables"]["perfiles"]["Row"];

/**
 * La persona con sesión, o null. Le pregunta a Supabase si la cuenta sigue existiendo: así una
 * sesión vieja de una cuenta ya borrada no sirve. Solo cuesta algo a quien tiene sesión; sin
 * cookie de sesión responde null sin salir a internet.
 */
export const obtenerUsuario = cache(async (): Promise<Usuario | null> => {
  const db = await obtenerClienteSesion();
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id, correo: data.user.email ?? "" };
});

/** El perfil de la persona con sesión, o null si todavía no lo ha llenado. */
export const obtenerPerfil = cache(async (): Promise<Perfil | null> => {
  const usuario = await obtenerUsuario();
  if (!usuario) return null;
  const db = await obtenerClienteSesion();
  const { data, error } = await db.from("perfiles").select("*").eq("id", usuario.id).maybeSingle();
  if (error) throw new Error(`No se pudo leer el perfil: ${error.message}`);
  return data;
});
