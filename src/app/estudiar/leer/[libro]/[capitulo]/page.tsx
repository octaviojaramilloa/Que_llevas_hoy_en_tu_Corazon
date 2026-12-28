import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TextoBiblico } from "@/components/estudiar/texto-biblico";
import { PestanasLibro } from "@/components/estudiar/pestanas-libro";
import { Tarjeta } from "@/components/tarjeta";
import { obtenerCapitulo, paginasDeLectura } from "@/lib/estudiar/biblia";
import { LIBROS_CON_PERSONAJES } from "@/lib/estudiar/personajes";
import { obtenerCatalogo } from "@/lib/estudiar/datos";
import { capitulosConQuiz } from "@/lib/estudiar/quiz-capitulos";
import { EDICION_PASAJES } from "@/lib/estudiar/pasajes-vista";

type Props = PageProps<"/estudiar/leer/[libro]/[capitulo]">;

export function generateStaticParams() {
  return paginasDeLectura();
}

async function cargar(params: Props["params"]) {
  const { libro: slug, capitulo } = await params;
  const lectura = obtenerCapitulo(slug, capitulo);
  const libro = lectura && (await obtenerCatalogo()).find((l) => l.slug === slug);
  return lectura && libro ? { ...lectura, libro } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const datos = await cargar(params);
  return datos
    ? {
        title: `${datos.libro.nombre} ${datos.capitulo.n} · Estudiar la Biblia`,
        description: `Lee completo el capítulo ${datos.capitulo.n} de ${datos.libro.nombre} en la Torres Amat, una traducción católica.`,
      }
    : {};
}

const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul";

/** Lectura de un libro, un capítulo por página. */
export default async function Leer({ params }: Props) {
  const datos = await cargar(params);
  if (!datos) notFound();
  const { libro, capitulo, total } = datos;
  const enlace = (n: number) => `/estudiar/leer/${libro.slug}/${n}`;

  return (
    <main>
      <Link
        href="/estudiar"
        className={`mb-4 inline-flex min-h-11 items-center text-[14px] font-semibold text-azul hover:underline ${FOCO}`}
      >
        ← Todos los libros
      </Link>

      <h1 className="mb-4 text-[25px] leading-tight font-bold tracking-[-0.01em] text-texto">
        {libro.nombre} {capitulo.n}
      </h1>

      {libro.tieneContenido && (
        <PestanasLibro
          slug={libro.slug}
          seLee
          conPersonajes={LIBROS_CON_PERSONAJES.includes(libro.slug)}
        />
      )}

      <details className="mb-5 rounded-[18px] bg-superficie px-4 shadow-item">
        <summary
          className={`flex min-h-12 cursor-pointer items-center text-[14.5px] font-semibold text-azul ${FOCO}`}
        >
          Ir a otro capítulo
        </summary>
        <nav aria-label="Capítulos">
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-2 pt-1 pb-4">
            {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
              <li key={n}>
                <Link
                  href={enlace(n)}
                  prefetch={false}
                  aria-label={`Capítulo ${n}`}
                  aria-current={n === capitulo.n ? "page" : undefined}
                  className={`flex min-h-11 items-center justify-center rounded-[12px] text-[15px] font-semibold ${FOCO} ${
                    n === capitulo.n ? "bg-azul text-sobre-azul" : "bg-etiqueta text-azul"
                  }`}
                >
                  {n}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </details>

      <Tarjeta>
        <div className="space-y-3 text-[17.5px] leading-[1.75] text-texto">
          {capitulo.versiculos.map((v) => (
            <p key={v.n} id={`v${v.n}`} className="scroll-mt-4">
              <sup className="mr-1.5 text-[12px] font-semibold text-texto-suave">{v.n}</sup>
              <TextoBiblico texto={v.texto} />
            </p>
          ))}
        </div>
      </Tarjeta>

      {capitulosConQuiz(libro.slug).includes(capitulo.n) && (
        <Link
          href={`${enlace(capitulo.n)}/quiz`}
          className={`mb-4 flex min-h-12 items-center justify-center rounded-full bg-etiqueta px-5 text-[15px] font-semibold text-azul ${FOCO}`}
        >
          Quiz del capítulo {capitulo.n}
        </Link>
      )}

      <nav aria-label="Capítulo anterior y siguiente" className="mb-6 flex justify-between gap-3">
        {capitulo.n > 1 ? (
          <Link
            href={enlace(capitulo.n - 1)}
            className={`inline-flex min-h-12 items-center rounded-full bg-superficie px-5 text-[15px] font-semibold text-azul shadow-item ${FOCO}`}
          >
            ← Capítulo {capitulo.n - 1}
          </Link>
        ) : (
          <span />
        )}
        {capitulo.n < total && (
          <Link
            href={enlace(capitulo.n + 1)}
            className={`inline-flex min-h-12 items-center rounded-full bg-azul px-5 text-[15px] font-semibold text-sobre-azul hover:bg-azul-oscuro ${FOCO}`}
          >
            Capítulo {capitulo.n + 1} →
          </Link>
        )}
      </nav>

      <div className="space-y-1.5 text-[13px] text-texto-suave">
        {capitulo.nota && <p>{capitulo.nota}</p>}
        <p>
          Las palabras <em>en cursiva</em> las añadió el traductor para explicar el texto.
        </p>
        <p>Texto: {EDICION_PASAJES}. Es una traducción católica.</p>
      </div>
    </main>
  );
}
