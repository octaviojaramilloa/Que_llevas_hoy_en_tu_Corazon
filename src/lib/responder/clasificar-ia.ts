import type { TemaVersiculos } from "@/lib/contenido/versiculos";
import { normalizar } from "./normalizar";

/** Función que le hace una pregunta a la IA y devuelve su respuesta en texto. */
export type PreguntarIA = (prompt: string, maxTokens: number) => Promise<string>;

export function construirPrompt(nombresTemas: readonly string[], mensaje: string): string {
  return (
    "Eres un clasificador. Lee el mensaje de una persona y elige EXACTAMENTE uno de estos temas de la lista, " +
    "el que mejor represente lo que siente o necesita. Responde SOLO con el nombre exacto del tema, sin " +
    "explicación ni puntuación adicional. Si ninguno encaja razonablemente, responde solo NINGUNO.\n\n" +
    `Temas disponibles: ${nombresTemas.join(", ")}\n\n` +
    `Mensaje de la persona: "${mensaje}"`
  );
}

/**
 * Regla de oro del proyecto: la respuesta de la IA solo sirve si corresponde a un tema real de la
 * lista. Cualquier otra cosa (texto inventado, "NINGUNO", vacío) se descarta y devuelve null.
 */
export function interpretarRespuestaIA(
  respuesta: string,
  temas: readonly TemaVersiculos[],
): TemaVersiculos | null {
  const limpio = normalizar(respuesta).trim();
  if (!limpio || limpio.includes("ninguno")) return null;
  return (
    temas.find((t) => {
      const nombre = normalizar(t.tema);
      return limpio.includes(nombre) || nombre.includes(limpio);
    }) ?? null
  );
}

/** Prioridad 2: solo se usa si las palabras clave no encontraron nada. Nunca lanza errores. */
export async function clasificarConIA(
  mensaje: string,
  temas: readonly TemaVersiculos[],
  preguntar: PreguntarIA | null,
): Promise<TemaVersiculos | null> {
  if (!preguntar) return null;
  try {
    const prompt = construirPrompt(
      temas.map((t) => t.tema),
      mensaje,
    );
    return interpretarRespuestaIA(await preguntar(prompt, 20), temas);
  } catch (error) {
    console.warn("Clasificación con IA falló; se usa el respaldo:", (error as Error).message);
    return null;
  }
}
