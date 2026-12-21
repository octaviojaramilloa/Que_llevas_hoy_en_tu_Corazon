import type { TemaVersiculos } from "@/lib/contenido/versiculos";
import { contienePalabra, normalizar } from "./normalizar";

/**
 * Prioridad 1: recorre todos los temas y cuenta cuántas palabras clave aparecen en el mensaje.
 * Gana el tema con más coincidencias; si hay empate gana el primero de la lista. Devuelve null si
 * ninguna palabra clave aparece.
 */
export function buscarPorPalabrasClave(
  mensaje: string,
  temas: readonly TemaVersiculos[],
): TemaVersiculos | null {
  const texto = normalizar(mensaje);
  let mejor: TemaVersiculos | null = null;
  let mejorPuntaje = 0;

  for (const tema of temas) {
    const puntaje = tema.keywords.filter((kw) => contienePalabra(texto, normalizar(kw))).length;
    if (puntaje > mejorPuntaje) {
      mejorPuntaje = puntaje;
      mejor = tema;
    }
  }
  return mejor;
}
