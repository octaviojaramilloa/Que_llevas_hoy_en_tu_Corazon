import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { cerrarSesion } from "@/app/cuenta/acciones";
import { Boton } from "@/components/boton";
import { BorrarCuenta } from "@/components/cuenta/borrar-cuenta";
import { FormularioPerfil } from "@/components/cuenta/formulario-perfil";
import { Tarjeta } from "@/components/tarjeta";
import { RESPONSABLE } from "@/lib/cuenta/politica";
import { obtenerPerfil, obtenerUsuario } from "@/lib/cuenta/usuario";

export const metadata: Metadata = { title: "Mis datos · Un momento con la Palabra" };

/** Completar el perfil la primera vez, y después ver, corregir o borrar los datos. */
export default function MisDatos() {
  return (
    <main>
      <Suspense fallback={<p className="text-center text-texto-suave">Un momento...</p>}>
        <Contenido />
      </Suspense>
    </main>
  );
}

async function Contenido() {
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/cuenta/entrar");
  const perfil = await obtenerPerfil();

  return (
    <>
      <header className="mb-6">
        {perfil && (
          <Link
            href="/cuenta/progreso"
            className="mb-3 inline-flex min-h-11 items-center text-[14px] font-semibold text-azul hover:underline"
          >
            ← Mi progreso
          </Link>
        )}
        <h1 className="mb-2 text-[25px] font-bold tracking-[-0.01em] text-texto">
          {perfil ? "Mis datos" : "Crea tu cuenta"}
        </h1>
        <p className="text-[14.5px] text-texto-suave">
          {perfil
            ? "Aquí ves todos los datos que guardamos de ti. Puedes corregirlos o borrarlos."
            : "Ya entraste con tu correo. Solo faltan tu nombre y tu autorización."}
        </p>
      </header>

      <Tarjeta>
        <FormularioPerfil
          correo={usuario.correo}
          responsable={RESPONSABLE.nombre}
          perfil={
            perfil && {
              nombres: perfil.nombres,
              apellidos: perfil.apellidos,
              celular: perfil.celular,
              ciudad: perfil.ciudad,
              parroquia: perfil.parroquia,
              comunidad: perfil.comunidad,
              fechaAceptacion: perfil.fecha_aceptacion,
            }
          }
        />
      </Tarjeta>

      <div className="space-y-3">
        <form action={cerrarSesion}>
          <Boton type="submit" variante="secundario" className="w-full">
            Cerrar sesión
          </Boton>
        </form>
        <BorrarCuenta />
      </div>
    </>
  );
}
