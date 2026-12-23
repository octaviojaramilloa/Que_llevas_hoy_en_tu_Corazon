import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormularioPerfil } from "@/components/cuenta/formulario-perfil";
import { Tarjeta } from "@/components/tarjeta";
import { RESPONSABLE } from "@/lib/cuenta/politica";
import { obtenerUsuario } from "@/lib/cuenta/usuario";

export const metadata: Metadata = { title: "Crear mi cuenta · Un momento con la Palabra" };

/** Registro: primero el formulario y después la confirmación por correo. */
export default function CrearCuenta() {
  return (
    <main>
      <header className="mb-6 text-center">
        <h1 className="mb-2 text-[25px] font-bold tracking-[-0.01em] text-texto">
          Crear mi cuenta
        </h1>
        <p className="text-[14.5px] text-texto-suave">
          Llena tus datos y te mandamos un correo para confirmar. No necesitas contraseña.
        </p>
      </header>

      <Suspense>
        <SiYaEntro />
      </Suspense>

      <Tarjeta>
        <FormularioPerfil perfil={null} correo={null} responsable={RESPONSABLE.nombre} />
      </Tarjeta>

      <p className="text-center text-[14px] text-texto-suave">
        ¿Ya tienes cuenta?{" "}
        <Link href="/cuenta/entrar" className="font-semibold text-azul underline">
          Entrar
        </Link>
      </p>
    </main>
  );
}

async function SiYaEntro() {
  if (await obtenerUsuario()) redirect("/cuenta");
  return null;
}
