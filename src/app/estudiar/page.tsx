import type { Metadata } from "next";
import Link from "next/link";
import { obtenerCatalogo } from "@/lib/estudiar/datos";
import { EtiquetaEstado } from "@/components/estudiar/etiqueta-estado";
import { DESCRIPCION_GRUPOS_ESTADO, GRUPOS, type LibroCatalogo } from "@/lib/estudiar/modelos";

export const metadata: Metadata = {
  title: "Estudiar la Biblia · Un momento con la Palabra",
  description:
    "Estudia los libros de la Biblia católica: ficha de cada libro, conexiones, un camino de lecciones y un quiz.",
};

/** Pantalla de inicio de "Estudiar la Biblia": los 73 libros por grupos. */
export default async function EstudiarLaBiblia() {
  const libros = await obtenerCatalogo();
  const conContenido = libros.filter((l) => l.tieneContenido).length;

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
          Los 73 libros de la Biblia católica. Ya puedes estudiar {conContenido}; los demás vienen
          pronto.
        </p>
      </header>

      <div
        role="group"
        aria-label="Cómo quieres estudiar"
        className="mb-6 flex gap-1 rounded-full bg-superficie/80 p-1 shadow-suave"
      >
        <span className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-azul text-[13.5px] font-semibold text-sobre-azul">
          Por libro
        </span>
        <span className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-[13.5px] font-semibold text-texto-suave">
          Por tema
          <span className="rounded-full bg-etiqueta px-2 py-0.5 text-[11px] text-azul">Pronto</span>
        </span>
      </div>

      {GRUPOS.map(({ grupo, titulo, descripcion }) => (
        <GrupoDeLibros
          key={grupo}
          titulo={titulo}
          descripcion={descripcion}
          libros={libros.filter((l) => l.grupo === grupo)}
        />
      ))}

      <p className="mt-6 text-center text-[13px] text-texto-suave">
        El contenido lo escribió una IA y lo está revisando una persona con formación católica. Los
        textos bíblicos son de la Torres Amat (1882), una traducción católica.
      </p>
    </main>
  );
}

function GrupoDeLibros({
  titulo,
  descripcion,
  libros,
}: {
  titulo: string;
  descripcion: string;
  libros: LibroCatalogo[];
}) {
  const listos = libros.filter((l) => l.tieneContenido);
  const pronto = libros.filter((l) => !l.tieneContenido);

  return (
    <section className="mb-7" aria-labelledby={`grupo-${libros[0]?.grupo}`}>
      <h2
        id={`grupo-${libros[0]?.grupo}`}
        className="mb-1.5 text-[13px] font-bold tracking-[0.02em] text-texto-suave uppercase"
      >
        {titulo}
      </h2>
      <p className="mb-3 text-[14px] leading-relaxed text-texto-medio">
        {descripcion} <EtiquetaEstado estado={DESCRIPCION_GRUPOS_ESTADO} />
      </p>

      {listos.length > 0 && (
        <ul className="mb-3 space-y-2.5">
          {listos.map((l) => (
            <li key={l.id}>
              <Link
                href={`/estudiar/${l.slug}`}
                className="flex min-h-14 items-center gap-3 rounded-[18px] bg-superficie px-4 py-3 shadow-item transition-shadow hover:shadow-suave focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul"
              >
                <span
                  aria-hidden="true"
                  className="flex size-10 flex-none items-center justify-center rounded-full bg-etiqueta text-[13px] font-bold text-azul"
                >
                  {l.abreviatura}
                </span>
                <span className="flex-1">
                  <span className="block text-[15.5px] font-semibold text-texto">{l.nombre}</span>
                  {l.subtitulo && (
                    <span className="block text-[13px] text-texto-suave">{l.subtitulo}</span>
                  )}
                </span>
                <span aria-hidden="true" className="text-azul">
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pronto.length > 0 && (
        <div>
          <p className="mb-2 text-[13px] text-texto-suave">
            {listos.length > 0 ? "Pronto:" : "Pronto"}
          </p>
          <ul className="flex flex-wrap gap-2">
            {pronto.map((l) => (
              <li
                key={l.id}
                className="rounded-full border border-borde px-3 py-1 text-[13px] text-texto-suave"
              >
                {l.nombre}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
