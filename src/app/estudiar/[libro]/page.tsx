import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bloques } from "@/components/estudiar/bloques";
import { Desplegable } from "@/components/estudiar/desplegable";
import { Tarjeta } from "@/components/tarjeta";
import { Versiculos } from "@/components/estudiar/lee-los-dos";
import { obtenerLibro } from "@/lib/estudiar/datos";
import type { Bloque } from "@/lib/estudiar/modelos";
import { EDICION_PASAJES, obtenerPasaje } from "@/lib/estudiar/pasajes";

const CAJA_VERSICULO_CLAVE = 6;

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
          {caja.orden === CAJA_VERSICULO_CLAVE ? (
            <VersiculoClave bloques={caja.bloques} />
          ) : (
            <Bloques bloques={caja.bloques} />
          )}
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

/** El versículo clave con su texto a la vista; si aún no está copiado, solo la cita y la nota. */
function VersiculoClave({ bloques }: { bloques: Bloque[] }) {
  const citas = bloques.flatMap((b) => (b.tipo === "etiquetas" ? b.etiquetas : []));
  const pasajes = citas.flatMap((cita) => {
    const pasaje = obtenerPasaje(cita);
    return pasaje ? [{ cita, pasaje }] : [];
  });
  if (pasajes.length === 0) return <Bloques bloques={bloques} />;
  // Con el texto a la vista ya sobra el "Léelo en tu Biblia" de la nota.
  const notas = bloques.flatMap((b) => {
    if (b.tipo === "etiquetas") return [];
    const texto = b.texto
      .replace(/Léelo en tu Biblia: (.)/, (_, letra: string) => letra.toUpperCase())
      .replace(/Léelo en tu Biblia\.\s*/, "")
      .trim();
    return texto ? [{ ...b, texto }] : [];
  });

  return (
    <div className="space-y-2.5">
      <Bloques bloques={bloques.filter((b) => b.tipo === "etiquetas")} />
      {pasajes.map(({ cita, pasaje }) => (
        <blockquote key={cita} className="rounded-[14px] bg-cita p-3.5">
          <Versiculos pasaje={pasaje} />
          <footer className="mt-2 text-[12.5px] text-texto-suave">
            {pasaje.refEdicion && `En esta edición: ${pasaje.refEdicion}. `}Texto: {EDICION_PASAJES}
            .
          </footer>
        </blockquote>
      ))}
      {notas.length > 0 && <Bloques bloques={notas} />}
    </div>
  );
}
