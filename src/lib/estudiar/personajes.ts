import { z } from "zod";
import genesis from "../../../data/estudiar/personajes/genesis.json";

// Personajes de cada libro. Los escribió una IA: se muestran como borrador hasta que los revise una
// persona.

const personajesSchema = z.object({
  estado: z.enum(["borrador_ia", "en_revision", "aprobado"]),
  grupos: z
    .array(
      z.object({
        nombre: z.string().min(1),
        capitulos: z.string().min(1),
        personajes: z
          .array(
            z.object({
              nombre: z.string().min(1),
              quien: z.string().min(1),
              historia: z.string().min(1),
              citas: z.string().min(1),
              familia: z.string().min(1),
            }),
          )
          .min(1),
      }),
    )
    .min(1),
});

export type Personajes = z.infer<typeof personajesSchema>;

const PERSONAJES = new Map<string, Personajes>([["genesis", personajesSchema.parse(genesis)]]);

/** Slugs de los libros que ya tienen la pestaña "Personajes". */
export const LIBROS_CON_PERSONAJES: readonly string[] = [...PERSONAJES.keys()];

export function personajesDelLibro(slug: string): Personajes | undefined {
  return PERSONAJES.get(slug);
}
