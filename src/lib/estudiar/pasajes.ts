import "server-only";
import { z } from "zod";
import archivo from "../../../data/estudiar/pasajes.json";
import { pasajeDeLibro } from "./biblia";
import { EDICION_PASAJES, type Pasaje } from "./pasajes-vista";

export { EDICION_PASAJES, VERSICULOS_A_LA_VISTA, type Pasaje } from "./pasajes-vista";

// Texto bíblico de los pasajes de las conexiones. Sale de data/estudiar/pasajes.json, copiado de
// las fotos de la Torres Amat de 1882 (ver data/fuentes/), o del libro completo si ya está (biblia.ts). Nunca se escribe de memoria ni con IA.

const pasajeSchema = z.object({
  /** La cita con la numeración de esta edición, solo si es distinta (la Vulgata numera distinto). */
  refEdicion: z.string().min(1).optional(),
  versiculos: z
    .array(z.object({ n: z.number().int().positive(), texto: z.string().min(1) }))
    .min(1),
});

const archivoSchema = z.object({
  edicion: z.string().min(1),
  pasajes: z.record(z.string(), pasajeSchema),
});

const datos = archivoSchema.parse(archivo);
if (datos.edicion !== EDICION_PASAJES) {
  throw new Error(`pasajes.json dice "${datos.edicion}", la pantalla dice "${EDICION_PASAJES}"`);
}

/** El texto de una cita, o undefined si es un pasaje largo (capítulos enteros) que no se copia. */
export function obtenerPasaje(referencia: string): Pasaje | undefined {
  const p = datos.pasajes[referencia];
  if (!p) return pasajeDeLibro(referencia);
  return { ...(p.refEdicion ? { refEdicion: p.refEdicion } : {}), versiculos: p.versiculos };
}

/** Todos los textos que necesitan unas conexiones, para mandarlos juntos a la pantalla. */
export function pasajesDe(
  conexiones: readonly { desde: string; hasta: string }[],
): Record<string, Pasaje> {
  const salida: Record<string, Pasaje> = {};
  for (const { desde, hasta } of conexiones) {
    for (const ref of [desde, hasta]) {
      const p = obtenerPasaje(ref);
      if (p) salida[ref] = p;
    }
  }
  return salida;
}
