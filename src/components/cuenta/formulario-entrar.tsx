"use client";

import { useActionState } from "react";
import { enviarEnlace, type EstadoFormulario } from "@/app/cuenta/acciones";
import { Boton } from "@/components/boton";
import { AvisoFormulario, Campo } from "./campo";
import { RevisaTuCorreo } from "./revisa-tu-correo";

const INICIAL: EstadoFormulario = { estado: "inicio" };

/** Pide el correo y manda el enlace para entrar. Sin contraseña. */
export function FormularioEntrar() {
  const [estado, accion, enviando] = useActionState(enviarEnlace, INICIAL);

  if (estado.estado === "ok") {
    return <RevisaTuCorreo correo={estado.mensaje ?? ""} />;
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
