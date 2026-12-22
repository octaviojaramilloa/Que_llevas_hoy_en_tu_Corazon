"use client";

import { useActionState } from "react";
import { enviarEnlace, type EstadoFormulario } from "@/app/cuenta/acciones";
import { Boton } from "@/components/boton";
import { AvisoFormulario, Campo } from "./campo";

const INICIAL: EstadoFormulario = { estado: "inicio" };

/** Pide el correo y manda el enlace para entrar. Sin contraseña. */
export function FormularioEntrar() {
  const [estado, accion, enviando] = useActionState(enviarEnlace, INICIAL);

  if (estado.estado === "ok") {
    return (
      <div role="status">
        <p className="text-[16px] font-semibold text-texto">Revisa tu correo</p>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-texto-medio">
          Te enviamos un enlace a <strong className="font-semibold">{estado.mensaje}</strong>.
          Ábrelo desde este mismo celular o computador para entrar. Si no lo ves en unos minutos,
          busca en la carpeta de correo no deseado.
        </p>
      </div>
    );
  }

  return (
    <form action={accion} noValidate>
      <Campo
        id="correo"
        etiqueta="Tu correo"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="nombre@gmail.com"
        defaultValue={estado.valores?.correo}
        required
      />
      <Boton type="submit" disabled={enviando} className="mt-4 w-full">
        {enviando ? "Enviando..." : "Enviarme el enlace"}
      </Boton>
      {estado.estado === "error" && estado.mensaje && (
        <AvisoFormulario tipo="error">{estado.mensaje}</AvisoFormulario>
      )}
    </form>
  );
}
