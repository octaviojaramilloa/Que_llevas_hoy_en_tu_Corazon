import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pastillas } from "@/components/estudiar/bloques";
import { Desplegable } from "@/components/estudiar/desplegable";
import { Versiculos } from "@/components/estudiar/lee-los-dos";
import Link from "next/link";
import { Suspense } from "react";
import { MarcarPaso } from "@/components/estudiar/marcar-paso";
import { cuentasActivas } from "@/lib/cuenta/activas";
import { pasosHechos } from "@/lib/cuenta/progreso";
import { obtenerLibro } from "@/lib/estudiar/datos";
import type { Leccion } from "@/lib/estudiar/modelos";
import { EDICION_PASAJES, obtenerPasaje } from "@/lib/estudiar/pasajes";
import { versiculoDelPaso } from "@/lib/estudiar/versiculos-camino";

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
  const { camino, libro } = datos;

  return (
    <>
      <h2 className="mb-1 text-[18px] font-bold text-texto">Camino de {camino.length} pasos</h2>
      <p className="mb-4 text-[14px] text-texto-suave">
        Una lectura, una idea, una pregunta y una oración por día. Lee primero el pasaje en tu
        Biblia.
      </p>

      {/* Sin esperar la sesión se ven los pasos; los botones de "hecho" llegan después. */}
      {cuentasActivas() ? (
        <Suspense
          fallback={
            <Pasos camino={camino} libroId={libro.id} slug={libro.slug} hechos={undefined} />
          }
        >
          <PasosConProgreso camino={camino} libroId={libro.id} slug={libro.slug} />
        </Suspense>
      ) : (
        <Pasos camino={camino} libroId={libro.id} slug={libro.slug} hechos={undefined} />
      )}
    </>
  );
}

async function PasosConProgreso({
  camino,
  libroId,
  slug,
}: {
  camino: Leccion[];
  libroId: number;
  slug: string;
}) {
  const hechos = await pasosHechos(libroId);
  return <Pasos camino={camino} libroId={libroId} slug={slug} hechos={hechos} />;
}

/**
 * Los pasos del Camino. `hechos`: undefined mientras se lee la sesión (o con las cuentas escondidas), null si no hay cuenta, o
 * la lista de pasos ya hechos.
 */
function Pasos({
  camino,
  libroId,
  slug,
  hechos,
}: {
  camino: Leccion[];
  libroId: number;
  slug: string;
  hechos: number[] | null | undefined;
}) {
  return (
    <>
      {hechos && hechos.length > 0 && (
        <p className="mb-3 text-[14px] font-semibold text-verde">
          Llevas {hechos.length} de {camino.length} pasos.
        </p>
      )}
      {camino.map((paso, i) => (
        <Desplegable
          key={paso.orden}
          marca={hechos?.includes(paso.orden) ? "✓" : String(paso.orden)}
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
            <ParaAprender cita={versiculoDelPaso(slug, paso.orden)} />
            {hechos && (
              <MarcarPaso
                libroId={libroId}
                orden={paso.orden}
                hechoAlInicio={hechos.includes(paso.orden)}
              />
            )}
          </div>
        </Desplegable>
      ))}

      {hechos === null && (
        <p className="mt-4 text-[13.5px] text-texto-suave">
          <Link href="/cuenta" className="font-semibold text-azul underline">
            Entra a tu cuenta
          </Link>{" "}
          para que la app recuerde los pasos que ya hiciste.
        </p>
      )}
    </>
  );
}

/** El versículo del paso, con su texto a la vista para aprenderlo. */
function ParaAprender({ cita }: { cita: string | undefined }) {
  const pasaje = cita ? obtenerPasaje(cita) : undefined;
  if (!pasaje) return null;
  return (
    <blockquote className="rounded-[14px] bg-cita p-3.5">
      <h3 className="text-[13px] font-bold text-texto-suave">Para aprender: {cita}</h3>
      <Versiculos pasaje={pasaje} />
      <footer className="mt-2 text-[12.5px] text-texto-suave">Texto: {EDICION_PASAJES}.</footer>
    </blockquote>
  );
}
