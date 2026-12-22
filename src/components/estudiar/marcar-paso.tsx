"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { marcarPaso } from "@/app/cuenta/acciones";

/** Botón "Ya hice este paso" del Camino. Se guarda en la cuenta de la persona. */
export function MarcarPaso({
  libroId,
  orden,
  hechoAlInicio,
}: {
  libroId: number;
  orden: number;
  hechoAlInicio: boolean;
}) {
  const [hecho, setHecho] = useState(hechoAlInicio);
  const [aviso, setAviso] = useState<"sin-cuenta" | "error" | null>(null);
  const [guardando, iniciar] = useTransition();

  function cambiar() {
    const nuevo = !hecho;
    setHecho(nuevo);
    setAviso(null);
    iniciar(async () => {
      const r = await marcarPaso({ libroId, orden, hecho: nuevo });
      if (!r.guardado) {
        setHecho(!nuevo);
        setAviso(r.motivo);
      }
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={cambiar}
        disabled={guardando}
        aria-pressed={hecho}
        className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-full border-[1.5px] px-4 text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul ${
          hecho
            ? "border-verde bg-verde-fondo text-verde"
            : "border-borde text-texto-suave hover:text-azul"
        }`}
      >
        <span aria-hidden="true">{hecho ? "✓" : "○"}</span>
        {hecho ? "Hecho" : "Marcar como hecho"}
      </button>
      {aviso && (
        <p role="alert" className="mt-2 text-[13px] text-error">
          {aviso === "sin-cuenta" ? (
            <>
              Para guardar tu avance{" "}
              <Link href="/cuenta" className="font-semibold underline">
                entra a tu cuenta
              </Link>
              .
            </>
          ) : (
            "No se pudo guardar. Inténtalo de nuevo."
          )}
        </p>
      )}
    </div>
  );
}
