import { z } from "zod";
import archivo from "../../../data/estudiar/epocas.json";

// Línea de épocas de la historia de Israel y, para algunos libros, en qué época se escribieron y
// quién los escribió. Lo escribió una IA: se muestra como borrador hasta que lo revise una persona.

const epocaSchema = z.object({
  nombre: z.string().min(1),
  fecha: z.string().min(1),
  texto: z.string().min(1),
});

const archivoSchema = z
  .object({
    estado: z.enum(["borrador_ia", "en_revision", "aprobado"]),
    epocas: z.array(epocaSchema).min(2),
    libros: z.record(
      z.string(),
      z.object({
        epoca: z.string().min(1),
        nota: z.string().min(1),
        autor: z.object({
          iniciales: z.string().min(1).max(3),
          nombre: z.string().min(1),
          detalle: z.string().min(1),
        }),
      }),
    ),
  })
  .refine(
    (d) => Object.values(d.libros).every((l) => d.epocas.some((e) => e.nombre === l.epoca)),
    "Cada libro debe apuntar a una época que exista",
  );

export type Epoca = z.infer<typeof epocaSchema>;

const datos = archivoSchema.parse(archivo);

export const EPOCAS = datos.epocas;
export const ESTADO_EPOCAS = datos.estado;

/** Época, nota y autor de un libro, o undefined si ese libro todavía no los tiene. */
export function epocaDelLibro(slug: string) {
  return datos.libros[slug];
}
