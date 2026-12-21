"use client";

import { useSyncExternalStore } from "react";
import { leerDiario, leerDiarioServidor, suscribirDiario } from "@/lib/diario";

/**
 * Historial de momentos guardado en el navegador. React muestra el texto escapado, así que lo que
 * escribió la persona nunca se interpreta como código (en la versión anterior sí podía pasar).
 */
export function TuCamino() {
  const diario = useSyncExternalStore(suscribirDiario, leerDiario, leerDiarioServidor);

  return (
    <section aria-labelledby="titulo-camino">
      <h2 id="titulo-camino" className="mt-8 mb-3 text-[15px] font-bold text-texto">
        Tu camino
      </h2>
      {diario.length === 0 ? (
        <p className="text-[13px] text-texto-tenue">
          Aún no has compartido nada. Tu primer momento con la Palabra aparecerá aquí.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {diario.map((d, i) => (
            <li key={`${d.fecha}-${i}`} className="rounded-2xl bg-superficie px-4 py-3 shadow-item">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[12.5px] font-bold text-azul">
                  {d.ref} · {d.tema}
                </span>
                <span className="shrink-0 text-[11px] text-texto-tenue">{d.fecha}</span>
              </div>
              <p className="mt-1 text-[12.5px] text-texto-suave">{d.snippet}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
