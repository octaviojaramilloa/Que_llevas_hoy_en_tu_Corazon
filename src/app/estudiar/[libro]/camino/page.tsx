import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pastillas } from "@/components/estudiar/bloques";
import { Desplegable } from "@/components/estudiar/desplegable";
import { obtenerLibro } from "@/lib/estudiar/datos";

export async function generateMetadata({
  params,
}: PageProps<"/estudiar/[libro]/camino">): Promise<Metadata> {
  const datos = await obtenerLibro((await params).libro);
  return datos ? { title: `${datos.libro.nombre}: camino · Estudiar la Biblia` } : {};
}

/** Pestaña "Camino": pasos cortos con una lectura, una idea, una pregunta y una oración. */
export default async function Camino({ params }: PageProps<"/estudiar/[libro]/camino">) {
  const datos = await obtenerLibro((await params).libro);
  if (!datos) notFound();
  const { camino } = datos;

  return (
    <>
      <h2 className="mb-1 text-[18px] font-bold text-texto">Camino de {camino.length} pasos</h2>
      <p className="mb-4 text-[14px] text-texto-suave">
        Una lectura, una idea, una pregunta y una oración por día. Lee primero el pasaje en tu
        Biblia.
      </p>

      {camino.map((paso, i) => (
        <Desplegable
          key={paso.orden}
          marca={String(paso.orden)}
          titulo={paso.titulo}
          abierto={i === 0}
        >
          <div className="space-y-3 text-[15px] leading-relaxed">
            <div>
              <h3 className="mb-1.5 text-[13px] font-bold text-texto-suave">Lee en tu Biblia</h3>
              <Pastillas textos={paso.referencias} />
            </div>
            <p className="text-texto-medio">{paso.idea}</p>
            <p className="text-texto-medio">
              <strong className="font-semibold text-texto">Para pensar: </strong>
              {paso.pregunta}
            </p>
            <p className="rounded-2xl bg-oracion px-4 py-3 text-[14.5px] text-azul italic">
              {paso.oracion}
            </p>
          </div>
        </Desplegable>
      ))}

      <p className="mt-4 text-[13px] text-texto-suave">
        Pronto podrás crear tu cuenta y la app recordará los pasos que ya hiciste.
      </p>
    </>
  );
}
