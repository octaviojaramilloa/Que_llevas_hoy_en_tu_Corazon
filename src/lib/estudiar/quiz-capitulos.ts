import "server-only";
import { z } from "zod";
import hechos from "../../../data/estudiar/quiz-capitulos/hechos.json";
import juan from "../../../data/estudiar/quiz-capitulos/juan.json";
import lucas from "../../../data/estudiar/quiz-capitulos/lucas.json";
import marcos from "../../../data/estudiar/quiz-capitulos/marcos.json";
import corintios1 from "../../../data/estudiar/quiz-capitulos/1-corintios.json";
import corintios2 from "../../../data/estudiar/quiz-capitulos/2-corintios.json";
import galatas from "../../../data/estudiar/quiz-capitulos/galatas.json";
import mateo from "../../../data/estudiar/quiz-capitulos/mateo.json";
import romanos from "../../../data/estudiar/quiz-capitulos/romanos.json";

// El quiz de cada capítulo de los libros que se leen completos. Lo escribió una IA: se muestra como
// borrador hasta que lo revise una persona (cambiando "estado" en el archivo).

const quizSchema = z.object({
  slug: z.string().min(1),
  estado: z.enum(["borrador_ia", "en_revision", "aprobado"]),
  capitulos: z.array(
    z.object({
      n: z.number().int().positive(),
      preguntas: z
        .array(
          z
            .object({
              /** Dónde está la respuesta, por ejemplo "4,37-39". */
              versiculos: z.string().regex(/^\d+,\d+(-\d+)?$/),
              enunciado: z.string().min(1),
              opciones: z.array(z.string().min(1)).length(4),
              correcta: z.number().int().min(0).max(3),
              explicacion: z.string().min(1),
            })
            .refine((p) => new Set(p.opciones).size === 4, "hay opciones repetidas"),
        )
        .min(1),
    }),
  ),
});

const QUICES = new Map(
  [mateo, marcos, lucas, juan, hechos, romanos, corintios1, corintios2, galatas].map((q) => [
    q.slug,
    quizSchema.parse(q),
  ]),
);

/** Las preguntas de un capítulo, o null si no tiene quiz. */
export function obtenerQuizCapitulo(slug: string, capitulo: string) {
  const quiz = QUICES.get(slug);
  const encontrado = quiz?.capitulos.find((c) => String(c.n) === capitulo);
  return quiz && encontrado ? { estado: quiz.estado, preguntas: encontrado.preguntas } : null;
}

/** Los capítulos de un libro que tienen quiz. */
export function capitulosConQuiz(slug: string): number[] {
  return QUICES.get(slug)?.capitulos.map((c) => c.n) ?? [];
}

/** Cada página de quiz que existe, para prepararlas de antemano. */
export function paginasDeQuiz(): { libro: string; capitulo: string }[] {
  return [...QUICES.values()].flatMap((q) =>
    q.capitulos.map((c) => ({ libro: q.slug, capitulo: String(c.n) })),
  );
}
