import { after } from "next/server";
import { z } from "zod";
import { obtenerPreguntarClaude } from "@/lib/claude";
import { registrarUso } from "@/lib/estadisticas";
import { obtenerIp } from "@/lib/ip";
import { consumirMensaje, MENSAJE_LIMITE } from "@/lib/limite-uso";
import { generarRespuesta, mensajeSchema } from "@/lib/responder";

const cuerpoSchema = z.object({ mensaje: mensajeSchema });

function error(mensaje: string, estado: number): Response {
  return Response.json({ error: mensaje }, { status: estado });
}

export async function POST(request: Request): Promise<Response> {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return error("No pudimos leer tu mensaje. Intenta de nuevo.", 400);
  }

  // Se valida en el servidor aunque el formulario ya valide (regla de seguridad del proyecto).
  const validado = cuerpoSchema.safeParse(cuerpo);
  if (!validado.success) {
    return error(validado.error.issues[0]?.message ?? "El mensaje no es válido.", 400);
  }

  if (!(await consumirMensaje(obtenerIp(request.headers)))) {
    return error(MENSAJE_LIMITE, 429);
  }

  try {
    const respuesta = await generarRespuesta(validado.data.mensaje, {
      preguntar: obtenerPreguntarClaude(),
    });
    // El contador se actualiza después de responder, sin hacer esperar a la persona.
    after(() => registrarUso(respuesta.tema));
    return Response.json(respuesta);
  } catch (e) {
    console.error("Error al generar la respuesta:", e);
    return error(
      "No pudimos generar una respuesta ahora mismo. Intenta de nuevo en un momento.",
      500,
    );
  }
}
