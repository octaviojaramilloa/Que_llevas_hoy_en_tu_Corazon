import type { Metadata } from "next";
import Link from "next/link";
import { EtiquetaEstado } from "@/components/estudiar/etiqueta-estado";
import { SelectorEstudio } from "@/components/estudiar/selector-estudio";
import { obtenerTemas } from "@/lib/estudiar/datos";
import { contarConexiones, librosDelTema } from "@/lib/estudiar/temas";

export const metadata: Metadata = {
  title: "Por tema · Estudiar la Biblia",
  description: "Estudia un mismo tema en varios libros de la Biblia católica.",
};

/** "Por tema": la lista de temas que se pueden seguir de un libro a otro. */
export default async function PorTema() {
  const temas = await obtenerTemas();

  return (
    <main>
      <header className="mb-6 text-center">
        <div
          aria-hidden="true"
          className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-superficie text-2xl shadow-marca"
        >
          📖
        </div>
        <h1 className="mb-2 text-[25px] font-bold tracking-[-0.01em] text-texto">
          Estudiar la Biblia
        </h1>
        <p className="text-[14.5px] text-texto-suave">
          Elige un tema y mira qué dicen de él distintos libros.
        </p>
      </header>

      <SelectorEstudio activo="tema" />

      <ul className="space-y-2.5">
        {temas.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/estudiar/temas/${t.slug}`}
              className="flex min-h-14 items-center gap-3 rounded-[18px] bg-superficie px-4 py-3 shadow-item transition-shadow hover:shadow-suave focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
            >
              <span className="flex-1">
                <span className="block text-[15.5px] font-semibold text-texto">{t.nombre}</span>
                <span className="block text-[13px] text-texto-suave">
                  {contarConexiones(t.conexiones.length)} · {librosDelTema(t).join(", ")}
                </span>
                <span className="mt-1.5 block">
                  <EtiquetaEstado estado={t.estado} />
                </span>
              </span>
              <span aria-hidden="true" className="text-azul">
                ›
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
