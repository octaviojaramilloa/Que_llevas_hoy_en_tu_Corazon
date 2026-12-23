import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EtiquetaEstado } from "@/components/estudiar/etiqueta-estado";
import { QuizLibro } from "@/components/estudiar/quiz-libro";
import { obtenerCatalogo } from "@/lib/estudiar/datos";
import { obtenerQuizCapitulo, paginasDeQuiz } from "@/lib/estudiar/quiz-capitulos";

type Props = PageProps<"/estudiar/leer/[libro]/[capitulo]/quiz">;

export function generateStaticParams() {
  return paginasDeQuiz();
}

async function cargar(params: Props["params"]) {
  const { libro: slug, capitulo } = await params;
  const quiz = obtenerQuizCapitulo(slug, capitulo);
  const libro = quiz && (await obtenerCatalogo()).find((l) => l.slug === slug);
  return quiz && libro ? { ...quiz, libro, capitulo } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const datos = await cargar(params);
  return datos
    ? { title: `${datos.libro.nombre} ${datos.capitulo}: quiz · Estudiar la Biblia` }
    : {};
}

/** El quiz de un capítulo. El puntaje se muestra, pero no se guarda en la cuenta. */
export default async function QuizCapitulo({ params }: Props) {
  const datos = await cargar(params);
  if (!datos) notFound();
  const { libro, capitulo, estado } = datos;
  const lectura = `/estudiar/leer/${libro.slug}/${capitulo}`;

  return (
    <main>
      <Link
        href={lectura}
        className="mb-4 inline-flex min-h-11 items-center text-[14px] font-semibold text-azul hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
      >
        ← Volver a leer {libro.nombre} {capitulo}
      </Link>
      <header className="mb-5 flex items-start justify-between gap-3">
        <h1 className="text-[25px] leading-tight font-bold tracking-[-0.01em] text-texto">
          Quiz de {libro.nombre} {capitulo}
        </h1>
        <EtiquetaEstado estado={estado} />
      </header>
      <QuizLibro
        // Al navegador solo viaja lo necesario para jugar.
        preguntas={datos.preguntas.map(({ enunciado, opciones, correcta, explicacion }) => ({
          enunciado,
          opciones,
          correcta,
          explicacion,
        }))}
        libroId={libro.id}
        conCuentas={false}
        deCapitulo
      />
    </main>
  );
}
