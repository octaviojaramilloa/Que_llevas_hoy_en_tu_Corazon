"use client";

import { useActionState } from "react";
import { borrarCuenta, type EstadoFormulario } from "@/app/cuenta/acciones";
import { Boton } from "@/components/boton";
import { AvisoFormulario } from "./campo";

const INICIAL: EstadoFormulario = { estado: "inicio" };

/** Borrar la cuenta: se abre primero, y pide marcar una casilla antes de borrar. */
export function BorrarCuenta() {
  const [estado, accion, enviando] = useActionState(borrarCuenta, INICIAL);
  return (
    <details className="rounded-2xl border border-borde p-4">
      <summary className="cursor-pointer text-[14.5px] font-semibold text-error">
        Borrar mi cuenta
      </summary>
      <form action={accion} className="mt-3">
        <p className="text-[13.5px] leading-relaxed text-texto-medio">
          Se borran para siempre tu cuenta, tus datos y todo tu avance. No se puede deshacer.
        </p>
        <label className="mt-3 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="confirmo"
            value="si"
            required
            className="mt-1 size-5 flex-none accent-azul"
          />
          <span className="text-[13.5px] text-texto-medio">Sí, quiero borrar todo.</span>
        </label>
        <Boton type="submit" variante="secundario" disabled={enviando} className="mt-3 w-full">
          {enviando ? "Borrando..." : "Borrar mi cuenta para siempre"}
        </Boton>
        {estado.estado === "error" && estado.mensaje && (
          <AvisoFormulario tipo="error">{estado.mensaje}</AvisoFormulario>
        )}
      </form>
    </details>
  );
}
