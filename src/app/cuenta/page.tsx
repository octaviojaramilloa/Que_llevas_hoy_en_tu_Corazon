import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { obtenerPerfil, obtenerUsuario } from "@/lib/cuenta/usuario";

export const metadata: Metadata = { title: "Mi cuenta · Un momento con la Palabra" };

/** "Mi cuenta" lleva a donde corresponde: entrar, completar el perfil o ver el progreso. */
export default function MiCuenta() {
  return (
    <main>
      <Suspense fallback={<p className="text-center text-texto-suave">Un momento...</p>}>
        <Redirigir />
      </Suspense>
    </main>
  );
}

async function Redirigir(): Promise<never> {
  if (!(await obtenerUsuario())) redirect("/cuenta/entrar");
  if (!(await obtenerPerfil())) redirect("/cuenta/perfil");
  redirect("/cuenta/progreso");
}
