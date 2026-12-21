import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LeeLosDos } from "@/components/estudiar/lee-los-dos";
import { TarjetaConexion } from "@/components/estudiar/tarjeta-conexion";
import { obtenerTemas } from "@/lib/estudiar/datos";
import { pasajesDe } from "@/lib/estudiar/pasajes";
import { contarConexiones } from "@/lib/estudiar/temas";

/** Se preparan de antemano las páginas de todos los temas. */
export async function generateStaticParams() {
  return (await obtenerTemas()).map((t) => ({ tema: t.slug }));
}

async function buscarTema(slug: string) {
  return (await obtenerTemas()).find((t) => t.slug === slug);
}

export async function generateMetadata({
  params,
}: PageProps<"/estudiar/temas/[tema]">): Promise<Metadata> {
  const tema = await buscarTema((await params).tema);
  return tema
    ? {
        title: `${tema.nombre} · Estudiar la Biblia`,
        description: `Pasajes de la Biblia que hablan de este tema: ${tema.nombre}.`,
      }
    : {};
}

/** Un tema: las parejas de pasajes que lo tratan, con su texto y su explicación. */
export default async function Tema({ params }: PageProps<"/estudiar/temas/[tema]">) {
  const tema = await buscarTema((await params).tema);
  if (!tema) notFound();
  const pasajes = pasajesDe(tema.conexiones);

  return (
    <main>
      <Link
        href="/estudiar/temas"
        className="mb-4 inline-flex min-h-11 items-center text-[14px] font-semibold text-azul hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
      >
        ← Todos los temas
      </Link>

      <h1 className="text-[25px] leading-tight font-bold tracking-[-0.01em] text-texto">
        {tema.nombre}
      </h1>
      <p className="mt-1 mb-5 text-[14px] text-texto-suave">
        {contarConexiones(tema.conexiones.length)} entre pasajes, en el orden de la Biblia.
      </p>

      <h2 className="mb-3 text-[18px] font-bold text-texto">Pasajes que se unen</h2>
      <ul className="space-y-3">
        {tema.conexiones.map((c) => (
          <li key={c.id}>
            <TarjetaConexion conexion={c}>
              <LeeLosDos desde={c.desde} hasta={c.hasta} pasajes={pasajes} />
              <Link
                href={`/estudiar/${c.libro.slug}/mapa`}
                className="mt-1 inline-flex min-h-11 items-center text-[13.5px] font-semibold text-azul hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
              >
                Ver el mapa de {c.libro.nombre} ›
              </Link>
            </TarjetaConexion>
          </li>
        ))}
      </ul>
    </main>
  );
}
