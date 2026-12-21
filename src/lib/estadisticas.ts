import "server-only";
import { obtenerClienteServidor } from "@/lib/supabase/servidor";

export interface Estadisticas {
  total: number;
  porTema: Record<string, number>;
  /** true si los datos vienen de Supabase (no se pierden al actualizar la app). */
  persistente: boolean;
}

// Respaldo en memoria para desarrollo local sin Supabase. Se reinicia con cada arranque.
const memoria: Record<string, number> = {};

/** Suma uno al tema. Nunca lanza errores: es solo un conteo interno. */
export async function registrarUso(tema: string): Promise<void> {
  const db = obtenerClienteServidor();
  if (!db) {
    memoria[tema] = (memoria[tema] ?? 0) + 1;
    return;
  }
  const { error } = await db.rpc("registrar_uso", { p_tema: tema });
  if (error) console.warn("Estadísticas: no se pudo registrar el uso:", error.message);
}

function conTotal(porTema: Record<string, number>, persistente: boolean): Estadisticas {
  const total = Object.values(porTema).reduce((suma, n) => suma + n, 0);
  return { total, porTema, persistente };
}

export async function obtenerEstadisticas(): Promise<Estadisticas> {
  const db = obtenerClienteServidor();
  if (!db) return conTotal({ ...memoria }, false);

  const { data, error } = await db
    .from("estadisticas_temas")
    .select("tema, cantidad")
    .order("cantidad", { ascending: false });
  if (error) throw new Error(`No se pudieron leer las estadísticas: ${error.message}`);
  return conTotal(Object.fromEntries(data.map((fila) => [fila.tema, fila.cantidad])), true);
}
