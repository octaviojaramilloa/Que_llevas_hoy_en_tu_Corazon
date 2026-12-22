import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Tarjeta } from "@/components/tarjeta";
import { obtenerProgreso } from "@/lib/cuenta/progreso";
import { obtenerPerfil, obtenerUsuario } from "@/lib/cuenta/usuario";
import { obtenerCatalogo, obtenerLibro } from "@/lib/estudiar/datos";

export const metadata: Metadata = { title: "Mi progreso · Un momento con la Palabra" };

/** "Mi progreso": pasos del Camino hechos y puntajes del quiz, libro por libro. */
export default function MiProgreso({ searchParams }: PageProps<"/cuenta/progreso">) {
  return (
    <main>
      <Suspense fallback={<p className="text-center text-texto-suave">Un momento...</p>}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/cuenta/progreso">, "searchParams">) {
  if (!(await obtenerUsuario())) redirect("/cuenta/entrar");
  const perfil = await obtenerPerfil();
  if (!perfil) redirect("/cuenta/perfil");

  const [progreso, catalogo, { bienvenida }] = await Promise.all([
    obtenerProgreso(),
    obtenerCatalogo(),
    searchParams,
  ]);
  const conContenido = catalogo.filter((l) => l.tieneContenido);
  const libros = await Promise.all(conContenido.map((l) => obtenerLibro(l.slug)));

  const filas = libros.flatMap((datos) => {
    if (!datos) return [];
    const hechos = progreso?.pasos.get(datos.libro.id)?.length ?? 0;
    const quiz = progreso?.quiz.get(datos.libro.id);
    return [{ libro: datos.libro, pasos: datos.camino.length, hechos, quiz }];
  });
  const empezados = filas.filter((f) => f.hechos > 0 || f.quiz);
  const sinEmpezar = filas.filter((f) => f.hechos === 0 && !f.quiz);

  return (
    <>
      <header className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[25px] font-bold tracking-[-0.01em] text-texto">Mi progreso</h1>
          <p className="mt-1 text-[14.5px] text-texto-suave">Hola, {perfil.nombres}.</p>
        </div>
        <Link
          href="/cuenta/perfil"
          className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-borde px-4 text-[13.5px] font-semibold text-texto-suave hover:text-azul"
        >
          Mis datos
        </Link>
      </header>

      {bienvenida && (
        <p
          role="status"
          className="mb-5 rounded-xl bg-verde-fondo px-3.5 py-2.5 text-[14px] text-verde"
        >
          ¡Listo, ya tienes tu cuenta! Marca los pasos del Camino y haz los quiz: aquí verás tu
          avance.
        </p>
      )}

      {empezados.length === 0 ? (
        <Tarjeta>
          <p className="text-[15px] text-texto-medio">
            Todavía no has empezado ningún libro. Elige uno en{" "}
            <Link href="/estudiar" className="font-semibold text-azul underline">
              Estudiar la Biblia
            </Link>
            , marca los pasos del Camino que vayas haciendo o haz su quiz.
          </p>
        </Tarjeta>
      ) : (
        <ul className="mb-6 space-y-3">
          {empezados.map((f) => (
            <li key={f.libro.id}>
              <article className="rounded-[18px] bg-superficie p-4 shadow-item">
                <h2 className="text-[16px] font-semibold text-texto">
                  <Link href={`/estudiar/${f.libro.slug}/camino`} className="hover:text-azul">
                    {f.libro.nombre}
                  </Link>
                </h2>
                <p className="mt-2 text-[13.5px] text-texto-medio">
                  Camino: {f.hechos} de {f.pasos} pasos
                </p>
                <div
                  role="progressbar"
                  aria-label={`Camino de ${f.libro.nombre}`}
                  aria-valuemin={0}
                  aria-valuemax={f.pasos}
                  aria-valuenow={f.hechos}
                  className="mt-1.5 h-2 overflow-hidden rounded-full bg-etiqueta"
                >
                  <div
                    className="h-full rounded-full bg-azul"
                    style={{ width: `${f.pasos ? (f.hechos / f.pasos) * 100 : 0}%` }}
                  />
                </div>
                <p className="mt-2.5 text-[13.5px] text-texto-medio">
                  {f.quiz
                    ? `Quiz: mejor ${f.quiz.mejor} de ${f.quiz.total} · último ${f.quiz.ultimo} de ${f.quiz.total}`
                    : "Quiz: todavía no lo haces"}
                </p>
              </article>
            </li>
          ))}
        </ul>
      )}

      {sinEmpezar.length > 0 && empezados.length > 0 && (
        <>
          <h2 className="mb-2 text-[13px] font-bold tracking-[0.02em] text-texto-suave uppercase">
            Por empezar
          </h2>
          <ul className="flex flex-wrap gap-2">
            {sinEmpezar.map((f) => (
              <li key={f.libro.id}>
                <Link
                  href={`/estudiar/${f.libro.slug}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-borde px-3.5 text-[13.5px] text-texto-medio hover:text-azul"
                >
                  {f.libro.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
