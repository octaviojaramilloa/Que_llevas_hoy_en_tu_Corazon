"use client";

import { useState } from "react";
import type { Epoca } from "@/lib/estudiar/epocas";

/** Las épocas de Israel en fila. Al tocar una se ve qué pasó; el punto marca la del libro. */
export function LineaEpocas({
  epocas,
  epocaDelLibro,
  nombreLibro,
}: {
  epocas: readonly Epoca[];
  epocaDelLibro: string;
  nombreLibro: string;
}) {
  const inicial = Math.max(
    0,
    epocas.findIndex((e) => e.nombre === epocaDelLibro),
  );
  const [elegida, setElegida] = useState(inicial);
  const actual = epocas[elegida] ?? epocas[0];

  return (
    <div>
      <ol className="flex flex-wrap gap-2" aria-label="Épocas de la historia de Israel">
        {epocas.map((e, i) => {
          const delLibro = e.nombre === epocaDelLibro;
          const activa = i === elegida;
          return (
            <li key={e.nombre}>
              <button
                type="button"
                aria-pressed={activa}
                onClick={() => setElegida(i)}
                className={`min-h-11 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul ${
                  activa
                    ? "bg-azul text-sobre-azul"
                    : "bg-superficie text-texto-medio shadow-item hover:text-azul"
                }`}
              >
                {e.nombre}
                {delLibro && (
                  <span aria-label={`, aquí se escribió ${nombreLibro}`} className="ml-1">
                    ●
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      {actual && (
        <div aria-live="polite" className="mt-3 rounded-[18px] bg-superficie p-4 shadow-item">
          <p className="text-[15px] font-semibold text-texto">
            {actual.nombre} <span className="font-normal text-texto-suave">· {actual.fecha}</span>
          </p>
          <p className="mt-1 text-[14.5px] leading-relaxed text-texto-medio">{actual.texto}</p>
        </div>
      )}
    </div>
  );
}
