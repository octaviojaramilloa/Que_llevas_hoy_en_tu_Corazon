import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bloques } from "@/components/estudiar/bloques";
import { Desplegable } from "@/components/estudiar/desplegable";
import { Tarjeta } from "@/components/tarjeta";
import { obtenerLibro } from "@/lib/estudiar/datos";

export async function generateMetadata({
  params,
}: PageProps<"/estudiar/[libro]">): Promise<Metadata> {
  const datos = await obtenerLibro((await params).libro);
  return datos
    ? {
        title: `${datos.libro.nombre} · Estudiar la Biblia`,
        description: `Ficha del libro de ${datos.libro.nombre}: quién lo escribió, propósito, temas y estructura.`,
      }
    : {};
}

/** Pestaña "Ficha": cajas desplegables numeradas y la pregunta para conversar en grupo. */
export default async function Ficha({ params }: PageProps<"/estudiar/[libro]">) {
  const datos = await obtenerLibro((await params).libro);
  if (!datos) notFound();
  const tieneCajaExtra = datos.ficha.some((c) => c.orden === 0);

  return (
    <>
      <h2 className="mb-1 text-[18px] font-bold text-texto">Ficha del libro</h2>
      <p className="mb-4 text-[14px] text-texto-suave">Toca cada caja para abrirla.</p>

      {datos.ficha.map((caja, i) => (
        <Desplegable
          key={caja.orden}
          marca={caja.orden === 0 ? "?" : String(caja.orden)}
          titulo={caja.titulo}
          abierto={i === 0 && (caja.orden === 0 || !tieneCajaExtra)}
        >
          <Bloques bloques={caja.bloques} />
        </Desplegable>
      ))}

      {datos.preguntasGrupo.length > 0 && (
        <>
          <h2 className="mt-7 mb-3 text-[18px] font-bold text-texto">Para conversar en grupo</h2>
          <Tarjeta className="space-y-3">
            {datos.preguntasGrupo.map((p) => (
              <p key={p.texto} className="text-[15px] leading-relaxed text-texto-medio">
                {p.texto}
              </p>
            ))}
          </Tarjeta>
        </>
      )}
    </>
  );
}
