import "server-only";
import { createHmac } from "node:crypto";
import { obtenerClienteServidor, type ClienteServidor } from "@/lib/supabase/servidor";

export const LIMITE_MENSAJES_POR_DIA = 5;
const UN_DIA_MS = 24 * 60 * 60 * 1000;

export const MENSAJE_LIMITE = `Llegaste al límite de ${LIMITE_MENSAJES_POR_DIA} mensajes por día. Vuelve mañana para compartir otro momento.`;

/**
 * Convierte la IP en una clave cifrada (HMAC-SHA256). La IP real nunca se guarda: es un dato
 * personal (Ley 1581). Con la misma IP y el mismo secreto siempre sale la misma clave.
 */
export function cifrarIp(ip: string, secreto: string): string {
  return createHmac("sha256", secreto).update(ip).digest("hex");
}

// Respaldo en memoria: solo para desarrollo local sin Supabase, o si Supabase falla.
const memoria = new Map<string, { cantidad: number; desde: number }>();

export function consumirEnMemoria(clave: string, ahora = Date.now()): boolean {
  const registro = memoria.get(clave);
  if (!registro || ahora - registro.desde > UN_DIA_MS) {
    memoria.set(clave, { cantidad: 1, desde: ahora });
    return true;
  }
  if (registro.cantidad >= LIMITE_MENSAJES_POR_DIA) return false;
  registro.cantidad++;
  return true;
}

async function consumirEnSupabase(db: ClienteServidor, clave: string): Promise<boolean> {
  const { data, error } = await db.rpc("consumir_mensaje", {
    p_clave: clave,
    p_limite: LIMITE_MENSAJES_POR_DIA,
  });
  if (error) throw new Error(error.message);
  return data[0]?.permitido ?? false;
}

/** Registra un mensaje de esta IP y dice si todavía está dentro del límite diario. */
export async function consumirMensaje(ip: string): Promise<boolean> {
  const secreto = process.env.IP_HASH_SECRET;
  const db = obtenerClienteServidor();
  if (process.env.NODE_ENV === "production" && (!secreto || !db)) {
    console.error("Falta IP_HASH_SECRET o la conexión a Supabase: el límite usa solo memoria.");
  }
  const clave = cifrarIp(ip, secreto || "solo-desarrollo-local");

  if (!db) return consumirEnMemoria(clave);
  try {
    return await consumirEnSupabase(db, clave);
  } catch (error) {
    console.warn("Límite: Supabase no respondió, se usa memoria:", (error as Error).message);
    return consumirEnMemoria(clave);
  }
}
