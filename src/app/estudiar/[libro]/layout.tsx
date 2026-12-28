import Link from "next/link";
import { notFound } from "next/navigation";
import { EtiquetaEstado } from "@/components/estudiar/etiqueta-estado";
import { PestanasLibro } from "@/components/estudiar/pestanas-libro";
import { LIBROS_PARA_LEER } from "@/lib/estudiar/biblia";
import { obtenerCatalogo, obtenerLibro } from "@/lib/estudiar/datos";
import { estadoDeConjunto } from "@/lib/estudiar/modelos";
import { LIBROS_CON_PERSONAJES } from "@/lib/estudiar/personajes";

/** Se preparan de antemano las páginas de los libros que ya tienen contenido. */
export async function generateStaticParams() {
  const libros = await obtenerCatalogo();
  return libros.filter((l) => l.tieneContenido).map((l) => ({ libro: l.slug }));
}

/** Encabezado y pestañas comunes a las pestañas de un libro. */
export default async function LayoutLibro({ children, params }: LayoutProps<"/estudiar/[libro]">) {
  const { libro: slug } = await params;
  const datos = await obtenerLibro(slug);
  if (!datos) notFound();
  const { libro } = datos;
  const estado = estadoDeConjunto([
    ...datos.ficha.map((c) => c.estado),
    ...datos.camino.map((l) => l.estado),
    ...datos.quiz.map((q) => q.estado),
    ...datos.conexiones.map((c) => c.estado),
  ]);

  return (
    <main>
      <Link
        href="/estudiar"
        className="mb-4 inline-flex min-h-11 items-center text-[14px] font-semibold text-azul hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
      >
        ← Todos los libros
      </Link>

      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[25px] leading-tight font-bold tracking-[-0.01em] text-texto">
            {libro.nombre}
          </h1>
          {libro.subtitulo && (
            <p className="mt-1 text-[14px] text-texto-suave">{libro.subtitulo}</p>
          )}
        </div>
        <EtiquetaEstado estado={estado} />
      </header>

      {libro.notaNumeracion && (
        <aside
          aria-label="Aviso sobre la numeración"
          className="mb-5 rounded-[18px] border border-borde bg-cita px-4 py-3 text-[13.5px] text-texto-medio"
        >
          <strong className="font-semibold text-texto">Ojo con la numeración. </strong>
          {libro.notaNumeracion}
        </aside>
      )}

      <PestanasLibro
        slug={libro.slug}
        seLee={LIBROS_PARA_LEER.includes(libro.slug)}
        conPersonajes={LIBROS_CON_PERSONAJES.includes(libro.slug)}
      />
      {children}
    </main>
  );
}
