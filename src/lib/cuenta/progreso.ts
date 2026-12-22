import "server-only";
import { obtenerClienteSesion } from "@/lib/supabase/sesion";
import { obtenerPerfil, obtenerUsuario } from "./usuario";

// Progreso de la persona con sesión. Las consultas usan su sesión: RLS solo le deja ver lo suyo.

export interface ProgresoQuiz {
  libroId: number;
  total: number;
  mejor: number;
  ultimo: number;
  ultimoEn: string;
}

export interface Progreso {
  /** Pasos hechos por libro: libroId → números de paso. */
  pasos: Map<number, number[]>;
  quiz: Map<number, ProgresoQuiz>;
}

export async function obtenerProgreso(): Promise<Progreso | null> {
  const usuario = await obtenerUsuario();
  if (!usuario) return null;
  const db = await obtenerClienteSesion();
  const [lecciones, quiz] = await Promise.all([
    db.from("progreso_lecciones").select("libro_id, leccion_orden").eq("usuario_id", usuario.id),
    db.from("progreso_quiz").select("*").eq("usuario_id", usuario.id),
  ]);
  if (lecciones.error || quiz.error) throw new Error("No se pudo leer tu progreso.");

  const pasos = new Map<number, number[]>();
  for (const l of lecciones.data)
    pasos.set(l.libro_id, [...(pasos.get(l.libro_id) ?? []), l.leccion_orden]);
  return {
    pasos,
    quiz: new Map(
      quiz.data.map((q) => [
        q.libro_id,
        {
          libroId: q.libro_id,
          total: q.total,
          mejor: q.mejor_puntaje,
          ultimo: q.ultimo_puntaje,
          ultimoEn: q.ultimo_en,
        },
      ]),
    ),
  };
}

/** Los pasos hechos de un libro, o null si la persona no tiene cuenta lista para guardar. */
export async function pasosHechos(libroId: number): Promise<number[] | null> {
  if (!(await obtenerPerfil())) return null;
  const progreso = await obtenerProgreso();
  return progreso ? (progreso.pasos.get(libroId) ?? []) : null;
}
