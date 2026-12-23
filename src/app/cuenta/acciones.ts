"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cuentasActivas } from "@/lib/cuenta/activas";
import { guardarPendiente } from "@/lib/cuenta/registro";
import { obtenerPerfil, obtenerUsuario } from "@/lib/cuenta/usuario";
import {
  correoSchema,
  leerFormularioPerfil,
  pasoSchema,
  resultadoQuizSchema,
} from "@/lib/cuenta/validacion";
import { obtenerClienteServidor } from "@/lib/supabase/servidor";
import { obtenerClienteSesion } from "@/lib/supabase/sesion";

// Acciones de la cuenta. Cada una comprueba de nuevo quién es la persona: nunca confía en un id
// que venga del navegador. Las que escriben datos usan el cliente con la sesión de la persona,
// así que las reglas RLS de la base son una segunda barrera.

export interface EstadoFormulario {
  estado: "inicio" | "ok" | "error";
  mensaje?: string;
  /**
   * Lo que la persona escribió. React vacía el formulario después de enviarlo; con esto se vuelve
   * a llenar y nadie pierde lo que escribió por un error.
   */
  valores?: Record<string, string>;
}

/** Los textos del formulario, para devolverlos si hay un error. */
function valoresDe(formulario: FormData): Record<string, string> {
  const valores: Record<string, string> = {};
  for (const [clave, valor] of formulario.entries()) {
    if (typeof valor === "string" && !clave.startsWith("$")) valores[clave] = valor.slice(0, 300);
  }
  return valores;
}

/** Dirección de esta app (para el enlace del correo), según la petición actual. */
async function direccionDelSitio(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocolo}://${host}`;
}

/** Pide a Supabase que mande el correo con el enlace. Devuelve el mensaje de error, o null. */
async function mandarCorreo(correo: string): Promise<string | null> {
  // Las acciones se pueden llamar sin pasar por la pantalla: aquí también se revisa el interruptor.
  if (!cuentasActivas()) return "Las cuentas todavía no están disponibles.";
  const db = await obtenerClienteSesion();
  const { error } = await db.auth.signInWithOtp({
    email: correo,
    options: { emailRedirectTo: `${await direccionDelSitio()}/auth/confirmar` },
  });
  if (!error) return null;
  // No se muestra el detalle técnico. El caso más común es pedir muchos enlaces seguidos.
  console.error("mandarCorreo:", error.status, error.code);
  return error.status === 429
    ? "Pediste varios enlaces seguidos. Espera unos minutos y vuelve a intentarlo."
    : "No pudimos enviar el correo en este momento. Inténtalo de nuevo en un rato.";
}

const FALTA_AUTORIZACION =
  "Para crear tu cuenta necesitamos que seas mayor de 18 años y autorices el uso de tus datos. Marca la casilla.";

/**
 * Registro: recibe el formulario completo y manda el correo de confirmación. La cuenta queda
 * creada cuando la persona toca el enlace (ver auth/confirmar). Responde lo mismo si el correo ya
 * tiene cuenta, para no revelar quién usa la app.
 */
export async function crearCuenta(
  _anterior: EstadoFormulario,
  formulario: FormData,
): Promise<EstadoFormulario> {
  const valores = valoresDe(formulario);
  const correo = correoSchema.safeParse(formulario.get("correo") ?? "");
  const datos = leerFormularioPerfil(formulario);
  const errores = [
    ...(datos.error?.issues ?? []).map((i) => i.message),
    ...(correo.error?.issues ?? []).map((i) => i.message),
  ];
  if (formulario.get("autorizo") !== "si") errores.push(FALTA_AUTORIZACION);
  if (!correo.success || !datos.success || errores.length > 0) {
    return { estado: "error", mensaje: errores.join(" "), valores };
  }

  const servidor = obtenerClienteServidor();
  if (!servidor) {
    return {
      estado: "error",
      mensaje: "No se pueden crear cuentas en este momento. Inténtalo de nuevo en un rato.",
      valores,
    };
  }
  // Primero el correo: su límite de envíos evita que alguien llene la base de registros falsos.
  // Si después no se guardan los datos, el enlace sirve igual y la app los pide al entrar.
  const error = await mandarCorreo(correo.data);
  if (error) return { estado: "error", mensaje: error, valores };
  await guardarPendiente(servidor, correo.data, datos.data);
  return { estado: "ok", mensaje: correo.data };
}

/**
 * Envía el enlace para entrar. Si el correo no tiene cuenta también lo envía (no se revela quién
 * tiene cuenta); al entrar, la app le pide los datos que faltan.
 */
export async function enviarEnlace(
  _anterior: EstadoFormulario,
  formulario: FormData,
): Promise<EstadoFormulario> {
  const correo = correoSchema.safeParse(formulario.get("correo") ?? "");
  if (!correo.success) {
    return {
      estado: "error",
      mensaje: correo.error.issues[0]?.message ?? "Correo no válido.",
      valores: valoresDe(formulario),
    };
  }

  const error = await mandarCorreo(correo.data);
  if (error) return { estado: "error", mensaje: error, valores: valoresDe(formulario) };
  return { estado: "ok", mensaje: correo.data };
}

/** Crea o actualiza el perfil. La primera vez exige la autorización expresa. */
export async function guardarPerfil(
  _anterior: EstadoFormulario,
  formulario: FormData,
): Promise<EstadoFormulario> {
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/cuenta/entrar");

  const datos = leerFormularioPerfil(formulario);
  if (!datos.success) {
    return {
      estado: "error",
      mensaje: datos.error.issues.map((i) => i.message).join(" "),
      valores: valoresDe(formulario),
    };
  }

  const db = await obtenerClienteSesion();
  const perfil = await obtenerPerfil();

  if (!perfil) {
    if (formulario.get("autorizo") !== "si") {
      return {
        estado: "error",
        valores: valoresDe(formulario),
        mensaje: FALTA_AUTORIZACION,
      };
    }
    const { error } = await db.from("perfiles").insert({
      id: usuario.id,
      correo: usuario.correo,
      acepta_tratamiento_datos: true,
      ...datos.data,
    });
    if (error) {
      console.error("guardarPerfil (crear):", error.code);
      return {
        estado: "error",
        mensaje: "No pudimos guardar tus datos. Inténtalo de nuevo.",
        valores: valoresDe(formulario),
      };
    }
    redirect("/cuenta/progreso?bienvenida=1");
  }

  const { error } = await db.from("perfiles").update(datos.data).eq("id", usuario.id);
  if (error) {
    console.error("guardarPerfil (editar):", error.code);
    return {
      estado: "error",
      mensaje: "No pudimos guardar los cambios. Inténtalo de nuevo.",
      valores: valoresDe(formulario),
    };
  }
  return { estado: "ok", mensaje: "Guardamos tus cambios.", valores: valoresDe(formulario) };
}

export async function cerrarSesion(): Promise<void> {
  const db = await obtenerClienteSesion();
  await db.auth.signOut();
  redirect("/estudiar");
}

/** Borra la cuenta y, en cascada, el perfil y todo el progreso. No se puede deshacer. */
export async function borrarCuenta(
  _anterior: EstadoFormulario,
  formulario: FormData,
): Promise<EstadoFormulario> {
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/cuenta/entrar");
  if (formulario.get("confirmo") !== "si") {
    return { estado: "error", mensaje: "Marca la casilla para confirmar que quieres borrar todo." };
  }

  // Borrar una cuenta de acceso solo se puede con la clave secreta (y solo la propia, por el id
  // que se acaba de verificar arriba).
  const admin = obtenerClienteServidor();
  if (!admin) {
    return { estado: "error", mensaje: "No se puede borrar la cuenta en este momento." };
  }
  const { error } = await admin.auth.admin.deleteUser(usuario.id);
  if (error) {
    console.error("borrarCuenta:", error.status);
    return { estado: "error", mensaje: "No pudimos borrar la cuenta. Inténtalo de nuevo." };
  }
  // La cuenta ya no existe: se borran también las cookies de la sesión en este navegador
  // (signOut no puede hacerlo con una cuenta que ya se borró).
  const almacen = await cookies();
  for (const c of almacen.getAll()) if (c.name.startsWith("sb-")) almacen.delete(c.name);
  redirect("/cuenta/entrar?borrada=1");
}

export type ResultadoGuardar =
  { guardado: true } | { guardado: false; motivo: "sin-cuenta" | "error" };

/** Marca o desmarca un paso del Camino. */
export async function marcarPaso(entrada: {
  libroId: number;
  orden: number;
  hecho: boolean;
}): Promise<ResultadoGuardar> {
  const paso = pasoSchema.safeParse(entrada);
  if (!paso.success) return { guardado: false, motivo: "error" };
  const usuario = await obtenerUsuario();
  if (!usuario || !(await obtenerPerfil())) return { guardado: false, motivo: "sin-cuenta" };

  const db = await obtenerClienteSesion();
  const { libroId, orden, hecho } = paso.data;
  const { error } = hecho
    ? await db
        .from("progreso_lecciones")
        .upsert(
          { usuario_id: usuario.id, libro_id: libroId, leccion_orden: orden },
          { onConflict: "usuario_id,libro_id,leccion_orden", ignoreDuplicates: true },
        )
    : await db
        .from("progreso_lecciones")
        .delete()
        .match({ usuario_id: usuario.id, libro_id: libroId, leccion_orden: orden });
  if (error) {
    console.error("marcarPaso:", error.code);
    return { guardado: false, motivo: "error" };
  }
  return { guardado: true };
}

/** Guarda el resultado de un quiz terminado (el último y, si es mejor, el mejor). */
export async function guardarResultadoQuiz(entrada: {
  libroId: number;
  puntaje: number;
  total: number;
}): Promise<ResultadoGuardar> {
  const resultado = resultadoQuizSchema.safeParse(entrada);
  if (!resultado.success) return { guardado: false, motivo: "error" };
  const usuario = await obtenerUsuario();
  if (!usuario || !(await obtenerPerfil())) return { guardado: false, motivo: "sin-cuenta" };

  const db = await obtenerClienteSesion();
  const { libroId, puntaje, total } = resultado.data;
  const { error } = await db.rpc("guardar_quiz", {
    p_libro_id: libroId,
    p_puntaje: puntaje,
    p_total: total,
  });
  if (error) {
    console.error("guardarResultadoQuiz:", error.code);
    return { guardado: false, motivo: "error" };
  }
  return { guardado: true };
}
