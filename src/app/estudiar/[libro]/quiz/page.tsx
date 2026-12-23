import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuizLibro } from "@/components/estudiar/quiz-libro";
import { cuentasActivas } from "@/lib/cuenta/activas";
import { obtenerLibro } from "@/lib/estudiar/datos";
import { capitulosConQuiz } from "@/lib/estudiar/quiz-capitulos";

export async function generateMetadata({
  params,
}: PageProps<"/estudiar/[libro]/quiz">): Promise<Metadata> {
  const datos = await obtenerLibro((await params).libro);
  return datos ? { title: `${datos.libro.nombre}: quiz · Estudiar la Biblia` } : {};
}

/** Pestaña "Quiz": una pregunta a la vez, con respuesta inmediata. */
export default async function Quiz({ params }: PageProps<"/estudiar/[libro]/quiz">) {
  const datos = await obtenerLibro((await params).libro);
  if (!datos) notFound();
  // Al navegador solo viaja lo necesario para jugar.
  const preguntas = datos.quiz.map(({ enunciado, opciones, correcta, explicacion }) => ({
    enunciado,
    opciones,
    correcta,
    explicacion,
  }));
  const { libro } = datos;
  const capitulos = capitulosConQuiz(libro.slug);
  return (
    <>
      <QuizLibro conCuentas={cuentasActivas()} preguntas={preguntas} libroId={libro.id} />
      {capitulos.length > 0 && (
        <nav aria-labelledby="quiz-capitulos" className="mt-8">
          <h2 id="quiz-capitulos" className="mb-1 text-[18px] font-bold text-texto">
            Un quiz por capítulo
          </h2>
          <p className="mb-3 text-[14px] text-texto-suave">Lee el capítulo y después pruébate.</p>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-2">
            {capitulos.map((n) => (
              <li key={n}>
                <Link
                  href={`/estudiar/leer/${libro.slug}/${n}/quiz`}
                  prefetch={false}
                  aria-label={`Quiz del capítulo ${n}`}
                  className="flex min-h-11 items-center justify-center rounded-[12px] bg-etiqueta text-[15px] font-semibold text-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
                >
                  {n}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
