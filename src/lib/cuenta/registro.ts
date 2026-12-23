import "server-only";
import type { ClienteServidor } from "@/lib/supabase/servidor";
import type { DatosPerfil } from "./validacion";

// Registro con el formulario primero: los datos esperan en `registros_pendientes` hasta que la
// persona toca el enlace de su correo. Solo entonces se crea el perfil.

const HORAS_DE_ESPERA = 24;

/** Guarda el formulario en espera. Si la persona lo manda otra vez, vale el último. */
export async function guardarPendiente(
  db: ClienteServidor,
  correo: string,
  datos: DatosPerfil,
): Promise<boolean> {
  const { error } = await db.from("registros_pendientes").upsert({
    correo,
    ...datos,
    acepta_tratamiento_datos: true,
    creado: new Date().toISOString(),
  });
  if (error) console.error("guardarPendiente:", error.code);
  return !error;
}

/**
 * Con el correo ya confirmado, crea el perfil con el formulario en espera y lo borra de allí.
 * Nunca cambia un perfil que ya existe: así nadie puede pisar los datos de otra persona llenando
 * el formulario con su correo. Devuelve true si la cuenta quedó creada ahora.
 */
export async function completarRegistro(
  db: ClienteServidor,
  usuario: { id: string; correo: string },
): Promise<boolean> {
  const correo = usuario.correo.toLowerCase();
  const desde = new Date(Date.now() - HORAS_DE_ESPERA * 60 * 60 * 1000).toISOString();
  const { data: pendiente, error } = await db
    .from("registros_pendientes")
    .select("*")
    .eq("correo", correo)
    .gte("creado", desde)
    .maybeSingle();
  if (error) console.error("completarRegistro (leer):", error.code);
  if (!pendiente) return false;

  const { creado, ...datos } = pendiente;
  const { data: creados, error: errorPerfil } = await db
    .from("perfiles")
    .upsert(
      // La autorización se dio al enviar el formulario, no al tocar el enlace.
      { ...datos, id: usuario.id, fecha_aceptacion: creado },
      { onConflict: "id", ignoreDuplicates: true },
    )
    .select("id");
  if (errorPerfil) {
    console.error("completarRegistro (crear):", errorPerfil.code);
    return false;
  }
  const { error: errorBorrar } = await db
    .from("registros_pendientes")
    .delete()
    .eq("correo", correo);
  if (errorBorrar) console.error("completarRegistro (borrar):", errorBorrar.code);
  return creados.length > 0;
}
