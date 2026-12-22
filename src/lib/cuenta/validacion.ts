import { z } from "zod";

// Reglas de los formularios de la cuenta. Se usan en el servidor, antes de guardar nada.
// Los límites coinciden con los de la base (supabase/migrations/20261221200000_cuentas_y_progreso.sql).

export const correoSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Escribe un correo válido, por ejemplo nombre@gmail.com." }).max(254));

/** Texto opcional: vacío se guarda como "sin dato" (null), nunca como texto vacío. */
const opcional = (max: number, nombre: string) =>
  z
    .string()
    .trim()
    .max(max, { error: `${nombre}: máximo ${max} letras.` })
    .transform((t) => (t === "" ? null : t));

export const perfilSchema = z.object({
  nombres: z
    .string()
    .trim()
    .min(1, { error: "Escribe tus nombres." })
    .max(80, { error: "Nombres: máximo 80 letras." }),
  apellidos: z
    .string()
    .trim()
    .min(1, { error: "Escribe tus apellidos." })
    .max(80, { error: "Apellidos: máximo 80 letras." }),
  celular: z
    .string()
    .trim()
    .refine((t) => t === "" || /^\+?[0-9 ]{7,20}$/.test(t), {
      error: "Celular: solo números (puede empezar con +), entre 7 y 20.",
    })
    .transform((t) => (t === "" ? null : t)),
  ciudad: opcional(80, "Ciudad"),
  parroquia: opcional(120, "Parroquia"),
  comunidad: opcional(120, "Comunidad"),
});

export type DatosPerfil = z.infer<typeof perfilSchema>;

/** Lee el formulario del perfil. Los campos que no vienen cuentan como vacíos. */
export function leerFormularioPerfil(formulario: FormData) {
  const campo = (nombre: string) => {
    const valor = formulario.get(nombre);
    return typeof valor === "string" ? valor : "";
  };
  return perfilSchema.safeParse({
    nombres: campo("nombres"),
    apellidos: campo("apellidos"),
    celular: campo("celular"),
    ciudad: campo("ciudad"),
    parroquia: campo("parroquia"),
    comunidad: campo("comunidad"),
  });
}

/** Un resultado de quiz que tiene sentido (nadie puede guardar 9 de 8). */
export const resultadoQuizSchema = z
  .object({
    libroId: z.number().int().min(1).max(73),
    puntaje: z.number().int().min(0),
    total: z.number().int().min(1).max(100),
  })
  .refine((r) => r.puntaje <= r.total, { error: "Puntaje no válido." });

export const pasoSchema = z.object({
  libroId: z.number().int().min(1).max(73),
  orden: z.number().int().min(1).max(100),
  hecho: z.boolean(),
});
