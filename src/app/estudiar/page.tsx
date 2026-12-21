import type { Metadata } from "next";
import { Tarjeta } from "@/components/tarjeta";

export const metadata: Metadata = {
  title: "Estudiar la Biblia · Un momento con la Palabra",
  description: "Estudia la Biblia católica por libro o por tema. Muy pronto.",
};

/** Pestaña 2: "Estudiar la Biblia". Se construye en la Fase 1. */
export default function EstudiarLaBiblia() {
  return (
    <main>
      <header className="mb-[22px] text-center">
        <div
          aria-hidden="true"
          className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-white text-2xl shadow-marca"
        >
          📖
        </div>
        <h1 className="mb-2 text-[25px] font-bold tracking-[-0.01em] text-texto">
          Estudiar la Biblia
        </h1>
        <p className="text-[14.5px] text-texto-suave">
          Por libro o por tema, con la Biblia católica
        </p>
      </header>

      <Tarjeta className="text-center">
        <span className="mb-3 inline-block rounded-full bg-etiqueta px-3.5 py-[5px] text-[11.5px] font-bold text-azul">
          Muy pronto
        </span>
        <p className="text-[14.5px] text-texto-medio">
          Estamos preparando esta sección: fichas de cada libro, mapa de conexiones entre
          versículos, un camino de lecciones y preguntas para repasar.
        </p>
        <p className="mt-3 text-[13px] text-texto-suave">
          Empezaremos con el Pentateuco y los libros de sabiduría.
        </p>
      </Tarjeta>
    </main>
  );
}
