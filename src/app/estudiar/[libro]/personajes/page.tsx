import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Desplegable } from "@/components/estudiar/desplegable";
import { EtiquetaEstado } from "@/components/estudiar/etiqueta-estado";
import { obtenerLibro } from "@/lib/estudiar/datos";
import { personajesDelLibro } from "@/lib/estudiar/personajes";

export async function generateMetadata({
  params,
}: PageProps<"/estudiar/[libro]/personajes">): Promise<Metadata> {
  const datos = await obtenerLibro((await params).libro);
  return datos ? { title: `${datos.libro.nombre}: personajes · Estudiar la Biblia` } : {};
}

/** Pestaña "Personajes": quién es quién, agrupado por las partes del libro. */
export default async function Personajes({ params }: PageProps<"/estudiar/[libro]/personajes">) {
  const datos = await obtenerLibro((await params).libro);
  const contenido = datos && personajesDelLibro(datos.libro.slug);
  if (!contenido) notFound();

  return (
    <>
      <p className="mb-4 text-[14px] text-texto-suave">
        Toca un nombre para conocer su historia. <EtiquetaEstado estado={contenido.estado} />
      </p>
      {contenido.grupos.map((g) => (
        <section key={g.nombre} className="mb-6">
          <h2 className="mb-3 text-[18px] font-bold text-texto">
            {g.nombre}{" "}
            <span className="text-[14px] font-normal text-texto-suave">· {g.capitulos}</span>
          </h2>
          {g.personajes.map((p) => (
            <Desplegable key={p.nombre} marca={p.nombre.charAt(0)} titulo={p.nombre}>
              <p className="text-[15px] font-semibold text-texto">{p.quien}</p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-texto-medio">{p.historia}</p>
              <p className="mt-2 text-[14px] text-texto-medio">
                <strong className="font-semibold text-texto">Familia: </strong>
                {p.familia}
              </p>
              <p className="mt-1 text-[14px] text-texto-medio">
                <strong className="font-semibold text-texto">Dónde leerlo: </strong>
                {p.citas}
              </p>
            </Desplegable>
          ))}
        </section>
      ))}
    </>
  );
}
