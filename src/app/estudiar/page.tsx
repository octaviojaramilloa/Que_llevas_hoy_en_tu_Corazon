import type { Metadata } from "next";
import Link from "next/link";
import { cuentasActivas } from "@/lib/cuenta/activas";
import { LIBROS_PARA_LEER } from "@/lib/estudiar/biblia";
import { obtenerCatalogo } from "@/lib/estudiar/datos";
import { EtiquetaEstado } from "@/components/estudiar/etiqueta-estado";
import { SelectorVista } from "@/components/estudiar/selector-vista";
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
  const paraLeer = libros.filter((l) => LIBROS_PARA_LEER.includes(l.slug)).map((l) => l.nombre);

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
          Los 73 libros de la Biblia católica. Ya puedes estudiar {conContenido} y leer completo{" "}
          {new Intl.ListFormat("es").format(paraLeer)}; los demás vienen pronto.
        </p>
      </header>

      <SelectorVista activa="libro" />
      {cuentasActivas() && (
        <p className="-mt-3 mb-6 text-center text-[13.5px] text-texto-suave">
          <Link href="/cuenta" className="font-semibold text-azul underline">
            Mi cuenta
          </Link>
          : guarda tu avance en el Camino y tus puntajes del quiz.
        </p>
      )}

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
  const seLee = (l: LibroCatalogo) => LIBROS_PARA_LEER.includes(l.slug);
  const listos = libros.filter((l) => l.tieneContenido || seLee(l));
  const pronto = libros.filter((l) => !l.tieneContenido && !seLee(l));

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
                href={l.tieneContenido ? `/estudiar/${l.slug}` : `/estudiar/leer/${l.slug}/1`}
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
                  {(l.subtitulo || seLee(l)) && (
                    <span className="block text-[13px] text-texto-suave">
                      {l.subtitulo ?? `Para leer completo: ${l.capitulos} capítulos`}
                    </span>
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
