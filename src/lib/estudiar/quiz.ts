// Lógica del quiz, separada de la pantalla para poder probarla.

export interface EstadoQuiz {
  /** Pregunta actual (empieza en 0). Si es igual al total, el quiz terminó. */
  indice: number;
  aciertos: number;
  /** Opción que tocó la persona en la pregunta actual, o null si todavía no responde. */
  elegida: number | null;
}

export const QUIZ_INICIAL: EstadoQuiz = { indice: 0, aciertos: 0, elegida: null };

export type AccionQuiz =
  | { tipo: "responder"; opcion: number; correcta: number }
  | { tipo: "siguiente" }
  | { tipo: "repetir" };

export function avanzarQuiz(estado: EstadoQuiz, accion: AccionQuiz): EstadoQuiz {
  switch (accion.tipo) {
    case "responder":
      // Solo cuenta la primera respuesta de cada pregunta.
      if (estado.elegida !== null) return estado;
      return {
        ...estado,
        elegida: accion.opcion,
        aciertos: estado.aciertos + (accion.opcion === accion.correcta ? 1 : 0),
      };
    case "siguiente":
      if (estado.elegida === null) return estado;
      return { ...estado, indice: estado.indice + 1, elegida: null };
    case "repetir":
      return QUIZ_INICIAL;
  }
}

/** Mensaje final según el puntaje (como en el prototipo: "muy bien" si falla 2 o menos). */
export function mensajeResultado(aciertos: number, total: number, deCapitulo = false): string {
  if (deCapitulo) {
    return aciertos >= total - 1
      ? "Muy bien. Leíste con atención este capítulo."
      : "Vuelve a leer el capítulo y repite el quiz. Así se aprende.";
  }
  return aciertos >= total - 2
    ? "Muy bien. Ya conoces lo básico de este libro."
    : "Vuelve a la ficha y repite el quiz. Así se aprende.";
}
