import { z } from "zod";
import datos from "../../../data/versiculos.json";

// Única fuente del contenido espiritual de "Hablando con Dios". Se valida al cargar: si alguien
// edita mal el archivo, la app falla al arrancar (y en las pruebas) en vez de mostrar algo roto.

const opcionSchema = z.object({
  ref: z.string().min(1),
  texto: z.string().min(1),
  /** Edición católica de la que sale el texto (regla del dueño: si no se sabe la edición, no se usa). */
  edicion: z.string().min(1),
  /** Cita como aparece en esa edición, si cambia la numeración (p. ej. los Salmos en la Vulgata). */
  refEdicion: z.string().min(1).optional(),
  reflexion: z.string().min(1),
  oracion: z.string().min(1),
});

const temaSchema = z.object({
  tema: z.string().min(1),
  keywords: z.array(z.string().min(1)).min(1),
  opciones: z.array(opcionSchema).min(1),
});

const baseSchema = z.object({
  aperturas: z.array(z.string().min(1)).min(1),
  cierres: z.array(z.string().min(1)).min(1),
  fallback: z.array(opcionSchema.extend({ tema: z.string().min(1) })).min(1),
  versiculos: z.array(temaSchema).min(1),
});

export type OpcionVersiculo = z.infer<typeof opcionSchema>;
export type TemaVersiculos = z.infer<typeof temaSchema>;
export type BaseVersiculos = z.infer<typeof baseSchema>;

export const baseVersiculos: BaseVersiculos = baseSchema.parse(datos);
