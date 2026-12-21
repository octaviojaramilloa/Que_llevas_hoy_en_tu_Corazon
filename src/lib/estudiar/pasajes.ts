import { z } from "zod";
import archivo from "../../../data/estudiar/pasajes.json";

// Texto bíblico de los pasajes de las conexiones. Sale de data/estudiar/pasajes.json, copiado de
// las fotos de la Torres Amat de 1882 (ver data/fuentes/). Nunca se escribe de memoria ni con IA.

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

export type Pasaje = z.infer<typeof pasajeSchema>;

const datos = archivoSchema.parse(archivo);

/** Edición de la que salen todos los textos, para mostrarla debajo. */
export const EDICION_PASAJES = datos.edicion;

/** Hasta cuántos versículos se muestran abiertos; los más largos van en un desplegable. */
export const VERSICULOS_A_LA_VISTA = 6;

/** El texto de una cita, o undefined si es un pasaje largo (capítulos enteros) que no se copia. */
export function obtenerPasaje(referencia: string): Pasaje | undefined {
  return datos.pasajes[referencia];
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
