import { timingSafeEqual } from "node:crypto";
import { obtenerEstadisticas } from "@/lib/estadisticas";

/** Compara contraseñas sin revelar, por el tiempo de respuesta, cuántos caracteres acertaron. */
function tokenValido(recibido: string | null, esperado: string | undefined): boolean {
  if (!recibido || !esperado) return false;
  const a = Buffer.from(recibido);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Estadísticas internas (no enlazadas desde la app). Sin ADMIN_TOKEN, o con un token incorrecto,
// responde 404 como si la ruta no existiera.
export async function GET(request: Request): Promise<Response> {
  const token = new URL(request.url).searchParams.get("token");
  if (!tokenValido(token, process.env.ADMIN_TOKEN)) {
    return new Response(null, { status: 404 });
  }
  try {
    return Response.json(await obtenerEstadisticas(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "No se pudieron leer las estadísticas." }, { status: 500 });
  }
}
