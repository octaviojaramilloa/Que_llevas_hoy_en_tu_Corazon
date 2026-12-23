"use client";

import Link from "next/link";
import { useEffect, useReducer, useState } from "react";
import { guardarResultadoQuiz, type ResultadoGuardar } from "@/app/cuenta/acciones";
import { Boton } from "@/components/boton";
import { Tarjeta } from "@/components/tarjeta";
import { avanzarQuiz, mensajeResultado, QUIZ_INICIAL } from "@/lib/estudiar/quiz";

export interface PreguntaParaJugar {
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
}

/** El quiz de un libro: una pregunta a la vez, barra de avance y resultado final. */
export function QuizLibro({
  preguntas,
  libroId,
  conCuentas,
  deCapitulo = false,
}: {
  preguntas: PreguntaParaJugar[];
  libroId: number;
  /** false cuando las cuentas están escondidas: el puntaje se muestra pero no se guarda. */
  conCuentas: boolean;
  /** true si las preguntas son de un solo capítulo (cambia el mensaje final). */
  deCapitulo?: boolean;
}) {
  const [estado, despachar] = useReducer(avanzarQuiz, QUIZ_INICIAL);
  const total = preguntas.length;

  if (total === 0) {
    return (
      <Tarjeta>
        <p className="text-[15px] text-texto-suave">Este libro todavía no tiene preguntas.</p>
      </Tarjeta>
    );
  }

  if (estado.indice >= total) {
    return (
      <section aria-live="polite">
        <h2 className="mb-3 text-[18px] font-bold text-texto">Resultado</h2>
        <Tarjeta>
          <p className="text-[24px] font-bold text-texto">
            {estado.aciertos} de {total}
          </p>
          <p className="mt-1.5 text-[15px] text-texto-medio">
            {mensajeResultado(estado.aciertos, total, deCapitulo)}
          </p>
          {conCuentas && (
            <GuardarResultado libroId={libroId} puntaje={estado.aciertos} total={total} />
          )}
        </Tarjeta>
        <Boton type="button" className="w-full" onClick={() => despachar({ tipo: "repetir" })}>
          Repetir el quiz
        </Boton>
      </section>
    );
  }

  const pregunta = preguntas[estado.indice]!;
  const respondida = estado.elegida !== null;
  const acerto = estado.elegida === pregunta.correcta;
  const ultima = estado.indice === total - 1;

  return (
    <section>
      <h2 className="mb-2 text-[18px] font-bold text-texto">
        Pregunta {estado.indice + 1} de {total}
      </h2>
      <div
        role="progressbar"
        aria-label="Avance del quiz"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={estado.indice}
        className="mb-4 h-2 overflow-hidden rounded-full bg-etiqueta"
      >
        <div
          className="h-full rounded-full bg-azul transition-[width]"
          style={{ width: `${(estado.indice / total) * 100}%` }}
        />
      </div>

      <Tarjeta>
        <p className="text-[16px] font-semibold text-texto">{pregunta.enunciado}</p>
      </Tarjeta>

      <ul className="mb-4 space-y-2.5">
        {pregunta.opciones.map((opcion, i) => (
          <li key={opcion}>
            <OpcionQuiz
              texto={opcion}
              resultado={
                !respondida
                  ? null
                  : i === pregunta.correcta
                    ? "correcta"
                    : i === estado.elegida
                      ? "incorrecta"
                      : null
              }
              deshabilitada={respondida}
              alElegir={() =>
                despachar({ tipo: "responder", opcion: i, correcta: pregunta.correcta })
              }
            />
          </li>
        ))}
      </ul>

      {respondida && (
        <div aria-live="polite">
          <Tarjeta>
            <p className={`font-bold ${acerto ? "text-verde" : "text-error"}`}>
              {acerto ? "¡Correcto!" : "No es esa."}
            </p>
            <p className="mt-1 text-[14.5px] text-texto-medio">{pregunta.explicacion}</p>
          </Tarjeta>
          <Boton type="button" className="w-full" onClick={() => despachar({ tipo: "siguiente" })}>
            {ultima ? "Ver resultado" : "Siguiente"}
          </Boton>
        </div>
      )}
    </section>
  );
}

interface OpcionProps {
  texto: string;
  resultado: "correcta" | "incorrecta" | null;
  deshabilitada: boolean;
  alElegir: () => void;
}

function OpcionQuiz({ texto, resultado, deshabilitada, alElegir }: OpcionProps) {
  const estilo =
    resultado === "correcta"
      ? "border-verde bg-verde-fondo"
      : resultado === "incorrecta"
        ? "border-error bg-error-fondo"
        : "border-transparent bg-superficie hover:border-borde";
  return (
    <button
      type="button"
      onClick={alElegir}
      disabled={deshabilitada}
      className={`flex min-h-12 w-full items-center gap-2 rounded-[18px] border-2 px-4 py-3 text-left text-[15px] text-texto shadow-item transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul disabled:cursor-default ${estilo}`}
    >
      <span className="flex-1">{texto}</span>
      {resultado === "correcta" && <span aria-label="Respuesta correcta">✓</span>}
      {resultado === "incorrecta" && <span aria-label="Tu respuesta, incorrecta">✗</span>}
    </button>
  );
}

/** Al terminar, guarda el puntaje en la cuenta (si hay) y dice qué pasó. */
function GuardarResultado({
  libroId,
  puntaje,
  total,
}: {
  libroId: number;
  puntaje: number;
  total: number;
}) {
  const [resultado, setResultado] = useState<ResultadoGuardar | null>(null);
  useEffect(() => {
    let vigente = true;
    guardarResultadoQuiz({ libroId, puntaje, total })
      .then((r) => vigente && setResultado(r))
      .catch(() => vigente && setResultado({ guardado: false, motivo: "error" }));
    return () => {
      vigente = false;
    };
  }, [libroId, puntaje, total]);

  if (!resultado) return null;
  return (
    <p className="mt-3 text-[13.5px] text-texto-suave">
      {resultado.guardado ? (
        <>
          Guardado en{" "}
          <Link href="/cuenta/progreso" className="font-semibold text-azul underline">
            Mi progreso
          </Link>
          .
        </>
      ) : resultado.motivo === "sin-cuenta" ? (
        <>
          <Link href="/cuenta" className="font-semibold text-azul underline">
            Entra a tu cuenta
          </Link>{" "}
          para guardar tus puntajes.
        </>
      ) : (
        "No se pudo guardar el puntaje esta vez."
      )}
    </p>
  );
}
