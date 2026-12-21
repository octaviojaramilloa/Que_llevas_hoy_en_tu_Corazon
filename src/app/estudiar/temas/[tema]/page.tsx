import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EtiquetaEstado } from "@/components/estudiar/etiqueta-estado";
import { LeeLosDos } from "@/components/estudiar/lee-los-dos";
import { TarjetaConexion } from "@/components/estudiar/tarjeta-conexion";
import { obtenerTema, obtenerTemas } from "@/lib/estudiar/datos";
import { estadoDeConjunto } from "@/lib/estudiar/modelos";
import { pasajesDe } from "@/lib/estudiar/pasajes";

/** Se preparan de antemano las páginas de todos los temas. */
export async function generateStaticParams() {
  return (await obtenerTemas()).map((t) => ({ tema: t.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/estudiar/temas/[tema]">): Promise<Metadata> {
  const tema = await obtenerTema((await params).tema);
  return tema ? { title: `${tema.nombre} · Por tema · Estudiar la Biblia` } : {};
}

/** Un tema: sus conexiones, de varios libros, en orden bíblico y con el texto de cada pasaje. */
export default async function PaginaTema({ params }: PageProps<"/estudiar/temas/[tema]">) {
  const tema = await obtenerTema((await params).tema);
  if (!tema) notFound();
  const pasajes = pasajesDe(tema.conexiones);
  const estado = estadoDeConjunto([tema.estado, ...tema.conexiones.map((c) => c.estado)]);

  return (
    <main>
      <Link
        href="/estudiar/temas"
        className="mb-4 inline-flex min-h-11 items-center text-[14px] font-semibold text-azul hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
      >
        ← Todos los temas
      </Link>

      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-bold tracking-[0.02em] text-texto-suave uppercase">Tema</p>
          <h1 className="text-[25px] leading-tight font-bold tracking-[-0.01em] text-texto">
            {tema.nombre}
          </h1>
        </div>
        <EtiquetaEstado estado={estado} />
      </header>

      <p className="mb-4 text-[14px] text-texto-suave">
        Cada tarjeta une dos pasajes que hablan de este tema. Léelos uno después del otro.
      </p>

      <h2 className="sr-only">Conexiones del tema</h2>
      <ul className="space-y-4">
        {tema.conexiones.map((c) => (
          <li key={`${c.libro.slug}-${c.orden}`}>
            <p className="mb-1.5 text-[13px] font-semibold text-texto-suave">
              De{" "}
              <Link
                href={`/estudiar/${c.libro.slug}/mapa`}
                className="text-azul hover:underline focus-visible:outline-2 focus-visible:outline-azul"
              >
                {c.libro.nombre}
              </Link>
            </p>
            <TarjetaConexion conexion={c}>
              <LeeLosDos desde={c.desde} hasta={c.hasta} pasajes={pasajes} />
            </TarjetaConexion>
          </li>
        ))}
      </ul>
    </main>
  );
}
