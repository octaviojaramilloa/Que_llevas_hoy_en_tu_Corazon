import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AvisoFormulario } from "@/components/cuenta/campo";
import { FormularioEntrar } from "@/components/cuenta/formulario-entrar";
import { Tarjeta } from "@/components/tarjeta";
import { obtenerUsuario } from "@/lib/cuenta/usuario";

export const metadata: Metadata = { title: "Entrar · Un momento con la Palabra" };

/** Entrar o crear la cuenta con un enlace al correo (sin contraseña). */
export default function Entrar({ searchParams }: PageProps<"/cuenta/entrar">) {
  return (
    <main>
      <header className="mb-6 text-center">
        <h1 className="mb-2 text-[25px] font-bold tracking-[-0.01em] text-texto">Mi cuenta</h1>
        <p className="text-[14.5px] text-texto-suave">
          Con una cuenta, la app recuerda los pasos del Camino que hiciste y tus puntajes del quiz.
          No necesitas contraseña: te mandamos un enlace a tu correo.
        </p>
      </header>

      <Suspense>
        <Mensajes searchParams={searchParams} />
      </Suspense>

      <Tarjeta>
        <FormularioEntrar />
      </Tarjeta>

      <p className="text-center text-[13px] leading-relaxed text-texto-suave">
        La cuenta es opcional: todo se puede leer sin ella. Lee cómo cuidamos tus datos en la{" "}
        <Link href="/privacidad" className="font-semibold text-azul underline">
          política de tratamiento de datos
        </Link>
        .
      </p>
    </main>
  );
}

async function Mensajes({ searchParams }: Pick<PageProps<"/cuenta/entrar">, "searchParams">) {
  // Si ya tiene sesión, no tiene sentido pedirle el correo otra vez.
  if (await obtenerUsuario()) redirect("/cuenta");
  const { error, borrada } = await searchParams;
  if (borrada)
    return <AvisoFormulario tipo="ok">Borramos tu cuenta y todos tus datos.</AvisoFormulario>;
  if (error)
    return (
      <AvisoFormulario tipo="error">
        El enlace no sirvió: puede que ya lo hayas usado, que haya vencido o que lo abrieras en otro
        navegador. Pide uno nuevo aquí abajo.
      </AvisoFormulario>
    );
  return null;
}
