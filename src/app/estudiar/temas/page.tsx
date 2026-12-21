import type { Metadata } from "next";
import Link from "next/link";
import { SelectorVista } from "@/components/estudiar/selector-vista";
import { obtenerTemas } from "@/lib/estudiar/datos";

export const metadata: Metadata = {
  title: "Por tema · Estudiar la Biblia",
  description: "Pasajes de distintos libros de la Biblia que hablan de un mismo tema.",
};

/** "Por tema": los temas que unen pasajes de varios libros. */
export default async function PorTema() {
  const temas = await obtenerTemas();

  return (
    <main>
      <header className="mb-6 text-center">
        <h1 className="mb-2 text-[25px] font-bold tracking-[-0.01em] text-texto">
          Estudiar la Biblia
        </h1>
        <p className="text-[14.5px] text-texto-suave">
          Un mismo tema recorre varios libros. Elige uno para ver cómo se responden los pasajes.
        </p>
      </header>

      <SelectorVista activa="tema" />

      <ul className="space-y-2.5">
        {temas.map((t) => {
          const libros = [...new Set(t.conexiones.map((c) => c.libro.nombre))];
          return (
            <li key={t.slug}>
              <Link
                href={`/estudiar/temas/${t.slug}`}
                className="flex min-h-14 items-center gap-3 rounded-[18px] bg-superficie px-4 py-3 shadow-item transition-shadow hover:shadow-suave focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
              >
                <span className="flex-1">
                  <span className="block text-[15.5px] font-semibold text-texto">{t.nombre}</span>
                  <span className="block text-[13px] text-texto-suave">
                    {t.conexiones.length} {t.conexiones.length === 1 ? "conexión" : "conexiones"} ·{" "}
                    {libros.join(", ")}
                  </span>
                </span>
                <span aria-hidden="true" className="text-azul">
                  ›
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 text-center text-[13px] text-texto-suave">
        Vendrán más temas a medida que se sumen libros.
      </p>
    </main>
  );
}
