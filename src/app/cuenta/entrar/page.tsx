import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AvisoFormulario } from "@/components/cuenta/campo";
import { FormularioEntrar } from "@/components/cuenta/formulario-entrar";
import { Tarjeta } from "@/components/tarjeta";
import { obtenerUsuario } from "@/lib/cuenta/usuario";

export const metadata: Metadata = { title: "Entrar · Un momento con la Palabra" };

/** Entrar con un enlace al correo (sin contraseña), o ir a crear la cuenta. */
export default function Entrar({ searchParams }: PageProps<"/cuenta/entrar">) {
  return (
    <main>
      <header className="mb-6 text-center">
        <h1 className="mb-2 text-[25px] font-bold tracking-[-0.01em] text-texto">Mi cuenta</h1>
        <p className="text-[14.5px] text-texto-suave">
          Con una cuenta, la app recuerda los pasos del Camino que hiciste y tus puntajes del quiz.
        </p>
      </header>

      <Suspense>
        <Mensajes searchParams={searchParams} />
      </Suspense>

      <Tarjeta>
        <h2 className="mb-1.5 text-[17px] font-semibold text-texto">¿Es tu primera vez?</h2>
        <p className="mb-4 text-[14px] text-texto-suave">
          Llena tus datos y confirma tu correo. Toma un par de minutos.
        </p>
        <Link
          href="/cuenta/crear"
          className="flex min-h-11 items-center justify-center rounded-full bg-azul px-6 text-[14.5px] font-semibold text-sobre-azul hover:bg-azul-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
        >
          Crear mi cuenta
        </Link>
      </Tarjeta>

      <Tarjeta>
        <h2 className="mb-1.5 text-[17px] font-semibold text-texto">Ya tengo cuenta</h2>
        <p className="mb-4 text-[14px] text-texto-suave">
          No necesitas contraseña: te mandamos un enlace a tu correo.
        </p>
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
        El enlace no sirvió: puede que ya lo hayas usado, que haya vencido o que esté incompleto.
        Escribe tu correo en «Ya tengo cuenta» y te mandamos uno nuevo.
      </AvisoFormulario>
    );
  return null;
}
