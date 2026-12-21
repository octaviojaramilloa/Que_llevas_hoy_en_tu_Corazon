import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pastillas } from "@/components/estudiar/bloques";
import { GraficoArcos } from "@/components/estudiar/grafico-arcos";
import { PuntoRelacion, TarjetaConexion } from "@/components/estudiar/tarjeta-conexion";
import { Tarjeta } from "@/components/tarjeta";
import { obtenerLibro } from "@/lib/estudiar/datos";
import { ordenarPorOrdenBiblico } from "@/lib/estudiar/arcos";
import { RELACIONES } from "@/lib/estudiar/modelos";
import { pasajesDe } from "@/lib/estudiar/pasajes";

export async function generateMetadata({
  params,
}: PageProps<"/estudiar/[libro]/mapa">): Promise<Metadata> {
  const datos = await obtenerLibro((await params).libro);
  return datos ? { title: `${datos.libro.nombre}: mapa · Estudiar la Biblia` } : {};
}

/** Pestaña "Mapa": el libro en breve y sus conexiones con otros libros. */
export default async function Mapa({ params }: PageProps<"/estudiar/[libro]/mapa">) {
  const datos = await obtenerLibro((await params).libro);
  if (!datos) notFound();
  const { libro, breve, conexiones } = datos;

  return (
    <>
      {breve && (
        <>
          <h2 className="mb-3 text-[18px] font-bold text-texto">El libro en breve</h2>
          <Tarjeta>
            <dl className="space-y-3 text-[15px]">
              <Dato nombre="Tipo">{breve.tipo}</Dato>
              <Dato nombre="Época">{breve.epoca}</Dato>
              <Dato nombre="Quiénes participan">{breve.participantes}</Dato>
              <Dato nombre="Enseñanzas principales">
                <div className="mt-1.5">
                  <Pastillas textos={breve.ensenanzas} />
                </div>
              </Dato>
            </dl>
          </Tarjeta>
        </>
      )}

      <h2 className="mt-7 mb-1 text-[18px] font-bold text-texto">Conexiones de este libro</h2>
      <p className="mb-4 text-[14px] text-texto-suave">
        Cada arco une un pasaje de este libro (a la izquierda) con un pasaje de otro libro (a la
        derecha). El color dice cómo se relacionan.
      </p>
      <Leyenda />

      {conexiones.length === 0 ? (
        <Tarjeta>
          <p className="text-[15px] text-texto-suave">Este libro todavía no tiene conexiones.</p>
        </Tarjeta>
      ) : (
        <>
          <GraficoArcos
            conexiones={conexiones}
            nombreLibro={libro.nombre}
            pasajes={pasajesDe(conexiones)}
          />
          <h3 className="mb-3 text-[16px] font-bold text-texto">Todas las conexiones</h3>
          <p className="-mt-2 mb-3 text-[13.5px] text-texto-suave">
            En el orden en que aparecen en el libro.
          </p>
          <ul className="space-y-3">
            {ordenarPorOrdenBiblico(conexiones).map((c) => (
              <li key={c.orden}>
                <TarjetaConexion conexion={c} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function Dato({ nombre, children }: { nombre: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-semibold text-texto">{nombre}</dt>
      <dd className="text-texto-medio">{children}</dd>
    </div>
  );
}

function Leyenda() {
  const usados = ["dice_lo_mismo", "lo_completa", "lo_cumple"] as const;
  return (
    <ul className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-texto-suave">
      {usados.map((t) => (
        <li key={t} className="flex items-center gap-1.5">
          <PuntoRelacion color={RELACIONES[t].color} />
          {RELACIONES[t].nombre}
        </li>
      ))}
    </ul>
  );
}
