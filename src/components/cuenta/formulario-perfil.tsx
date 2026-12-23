"use client";

import Link from "next/link";
import { useActionState } from "react";
import { crearCuenta, guardarPerfil, type EstadoFormulario } from "@/app/cuenta/acciones";
import { Boton } from "@/components/boton";
import { AvisoFormulario, Campo } from "./campo";
import { RevisaTuCorreo } from "./revisa-tu-correo";

const INICIAL: EstadoFormulario = { estado: "inicio" };

export interface PerfilEditable {
  nombres: string;
  apellidos: string;
  celular: string | null;
  ciudad: string | null;
  parroquia: string | null;
  comunidad: string | null;
  fechaAceptacion: string;
}

/**
 * Datos de la persona. La primera vez (sin perfil) pide la autorización expresa en una casilla
 * aparte y sin marcar. Sin `correo` es el registro: también lo pide, y al enviar llega un mensaje
 * para confirmarlo. Después, la misma pantalla sirve para ver y corregir los datos.
 */
export function FormularioPerfil({
  perfil,
  correo,
  responsable,
}: {
  perfil: PerfilEditable | null;
  correo: string | null;
  responsable: string;
}) {
  const [estado, accion, enviando] = useActionState(
    correo === null ? crearCuenta : guardarPerfil,
    INICIAL,
  );
  const nuevo = perfil === null;
  // Si hubo un error, se vuelve a mostrar lo que la persona escribió.
  const v = (campo: keyof PerfilEditable) =>
    estado.valores?.[campo] ?? (perfil?.[campo] as string | null | undefined) ?? "";

  if (correo === null && estado.estado === "ok") {
    return <RevisaTuCorreo correo={estado.mensaje ?? ""} nuevo />;
  }

  return (
    <form action={accion} className="space-y-4">
      {correo !== null && (
        <div>
          <p className="mb-1.5 text-[14px] font-semibold text-texto">Correo</p>
          <p className="text-[15px] text-texto-medio">{correo}</p>
        </div>
      )}
      <Campo
        id="nombres"
        etiqueta="Nombres"
        autoComplete="given-name"
        defaultValue={v("nombres")}
        maxLength={80}
        required
      />
      <Campo
        id="apellidos"
        etiqueta="Apellidos"
        autoComplete="family-name"
        defaultValue={v("apellidos")}
        maxLength={80}
        required
      />
      {correo === null && (
        <Campo
          id="correo"
          etiqueta="Correo"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="nombre@gmail.com"
          defaultValue={estado.valores?.correo}
          maxLength={254}
          required
        />
      )}
      <Campo
        id="celular"
        etiqueta="Celular"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        defaultValue={v("celular")}
        maxLength={20}
      />
      <Campo
        id="ciudad"
        etiqueta="Ciudad"
        autoComplete="address-level2"
        defaultValue={v("ciudad")}
        maxLength={80}
      />

      <fieldset className="rounded-2xl border border-borde p-4">
        <legend className="px-1 text-[14px] font-semibold text-texto">Tu comunidad de fe</legend>
        <p className="mb-3 text-[13px] leading-relaxed text-texto-suave">
          Estos dos datos muestran tu fe, por eso la ley los trata como datos sensibles. Responder
          es voluntario: puedes dejarlos en blanco y usar la app igual.
        </p>
        <div className="space-y-4">
          <Campo
            id="parroquia"
            etiqueta="Parroquia"
            defaultValue={v("parroquia")}
            maxLength={120}
          />
          <Campo
            id="comunidad"
            etiqueta="Comunidad o grupo"
            defaultValue={v("comunidad")}
            maxLength={120}
          />
        </div>
      </fieldset>

      {nuevo ? (
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-cita p-4">
          <input
            type="checkbox"
            name="autorizo"
            value="si"
            required
            defaultChecked={estado.valores?.autorizo === "si"}
            className="mt-1 size-5 flex-none accent-azul"
          />
          <span className="text-[13.5px] leading-relaxed text-texto-medio">
            Autorizo a {responsable} a tratar mis datos personales, incluidos los datos sensibles
            que yo decida dar (parroquia y comunidad), solo para crear mi cuenta y guardar mi avance
            de estudio, como explica la{" "}
            <Link href="/privacidad" className="font-semibold text-azul underline">
              política de tratamiento de datos
            </Link>
            . Sé que dar datos sensibles es voluntario y que puedo ver, corregir o borrar mis datos
            cuando quiera.
          </span>
        </label>
      ) : (
        <p className="text-[13px] text-texto-suave">
          Autorizaste el tratamiento de tus datos el{" "}
          {new Date(perfil.fechaAceptacion).toLocaleDateString("es-CO", { dateStyle: "long" })}.
          Puedes revocarlo borrando tu cuenta.
        </p>
      )}

      <Boton type="submit" disabled={enviando} className="w-full">
        {enviando ? "Guardando..." : nuevo ? "Crear mi cuenta" : "Guardar cambios"}
      </Boton>
      {estado.estado !== "inicio" && estado.mensaje && (
        <AvisoFormulario tipo={estado.estado === "ok" ? "ok" : "error"}>
          {estado.mensaje}
        </AvisoFormulario>
      )}
    </form>
  );
}
