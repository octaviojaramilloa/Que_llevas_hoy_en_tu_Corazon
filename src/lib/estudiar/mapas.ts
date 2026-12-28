import { z } from "zod";
import fondo from "../../../data/estudiar/mapas/fondo.json";
import genesis from "../../../data/estudiar/mapas/genesis.json";

// Mapas de "dónde ocurrió". Los lugares los escribió una IA: se muestran como borrador hasta que
// los revise una persona. El fondo (costas, lagos y ríos) es de Natural Earth, dominio público.

const lugarSchema = z.object({
  nombre: z.string().min(1),
  lon: z.number().min(22).max(56),
  lat: z.number().min(22).max(46),
  referencia: z.string().min(1),
  que_paso: z.string().min(1),
  aproximado: z.boolean().default(false),
});

const mapaSchema = z.object({
  estado: z.enum(["borrador_ia", "en_revision", "aprobado"]),
  partes: z
    .array(
      z.object({
        nombre: z.string().min(1),
        capitulos: z.string().min(1),
        nota: z.string().optional(),
        /** Si es un viaje, los lugares se unen con una línea en su orden. */
        recorrido: z.boolean(),
        lugares: z.array(lugarSchema).min(1),
        /** Lugares de la misma parte que no van en la línea del viaje. */
        otros: z.array(lugarSchema).default([]),
      }),
    )
    .min(1),
});

export type Lugar = z.infer<typeof lugarSchema>;
export type Mapa = z.infer<typeof mapaSchema>;

const MAPAS = new Map<string, Mapa>([["genesis", mapaSchema.parse(genesis)]]);

export const FONDO_MAPA = fondo;

export function mapaDelLibro(slug: string): Mapa | undefined {
  return MAPAS.get(slug);
}
