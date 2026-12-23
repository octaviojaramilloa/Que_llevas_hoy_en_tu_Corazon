import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizLibro } from "@/components/estudiar/quiz-libro";
import { cuentasActivas } from "@/lib/cuenta/activas";
import { obtenerLibro } from "@/lib/estudiar/datos";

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
  return <QuizLibro conCuentas={cuentasActivas()} preguntas={preguntas} libroId={datos.libro.id} />;
}
