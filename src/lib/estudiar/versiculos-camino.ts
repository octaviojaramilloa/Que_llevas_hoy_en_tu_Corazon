import "server-only";
import { z } from "zod";
import archivo from "../../../data/estudiar/versiculos-camino.json";

// El versículo para aprender en cada paso del Camino. Aquí va solo la cita: el texto sale de la
// Torres Amat (ver pasajes.ts), nunca se escribe aparte.

const datos = z
  .record(z.string(), z.record(z.string(), z.string().regex(/^(\d )?\p{L}+ \d+,\d+(-\d+)?$/u)))
  .parse(archivo);

/** La cita para aprender en un paso, o undefined si ese libro todavía no tiene. */
export function versiculoDelPaso(slug: string, orden: number): string | undefined {
  return datos[slug]?.[String(orden)];
}
