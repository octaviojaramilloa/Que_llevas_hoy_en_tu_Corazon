import { z } from "zod";

// Solo para el servidor y las pruebas: valida las cajas de la ficha al leerlas de la base.

/** Bloques de texto de las cajas de la ficha. Sin HTML: solo texto con **negrita**. */
export const bloqueSchema = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("p"), texto: z.string().min(1) }),
  z.object({ tipo: z.literal("nota"), texto: z.string().min(1) }),
  z.object({ tipo: z.literal("etiquetas"), etiquetas: z.array(z.string().min(1)).min(1) }),
]);
export const bloquesSchema = z.array(bloqueSchema).min(1);
export type Bloque = z.infer<typeof bloqueSchema>;
