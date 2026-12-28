import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pastillas } from "@/components/estudiar/bloques";
import { EtiquetaEstado } from "@/components/estudiar/etiqueta-estado";
import { GraficoArcos } from "@/components/estudiar/grafico-arcos";
import { LineaEpocas } from "@/components/estudiar/linea-epocas";
import { MapaLugares } from "@/components/estudiar/mapa-lugares";
import { PuntoRelacion, TarjetaConexion } from "@/components/estudiar/tarjeta-conexion";
import { Tarjeta } from "@/components/tarjeta";
import { obtenerLibro } from "@/lib/estudiar/datos";
import { ordenarPorOrdenBiblico } from "@/lib/estudiar/arcos";
import { FONDO_MAPA, mapaDelLibro } from "@/lib/estudiar/mapas";
import { RELACIONES } from "@/lib/estudiar/modelos";
import { pasajesDe } from "@/lib/estudiar/pasajes";
import { EPOCAS, ESTADO_EPOCAS, epocaDelLibro } from "@/lib/estudiar/epocas";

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
  const historia = epocaDelLibro(libro.slug);
  const lugares = mapaDelLibro(libro.slug);

  return (
    <>
      {lugares && (
        <div className="mb-7">
          <h2 className="mb-1 text-[18px] font-bold text-texto">Dónde ocurrió</h2>
          <p className="mb-3 text-[14px] text-texto-suave">
            Elige una parte del libro y toca un lugar. <EtiquetaEstado estado={lugares.estado} />
          </p>
          <MapaLugares mapa={lugares} fondo={FONDO_MAPA} />
        </div>
      )}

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

      {historia && (
        <>
          <h2 className="mt-7 mb-1 text-[18px] font-bold text-texto">
            Épocas de la historia de Israel
          </h2>
          <p className="mb-3 text-[14px] text-texto-suave">
            Toca cada época. El punto ● marca cuándo se escribió este libro.
          </p>
          <LineaEpocas epocas={EPOCAS} epocaDelLibro={historia.epoca} nombreLibro={libro.nombre} />
          <p className="mt-3 text-[13.5px] leading-relaxed text-texto-suave">
            ● {historia.nota} <EtiquetaEstado estado={ESTADO_EPOCAS} />
          </p>

          <h2 className="mt-7 mb-3 text-[18px] font-bold text-texto">¿Quién lo escribió?</h2>
          <Tarjeta>
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-12 flex-none items-center justify-center rounded-full bg-etiqueta text-[15px] font-bold text-azul"
              >
                {historia.autor.iniciales}
              </span>
              <div>
                <p className="text-[16px] font-semibold text-texto">{historia.autor.nombre}</p>
                <p className="mt-0.5 text-[14px] leading-relaxed text-texto-medio">
                  {historia.autor.detalle}
                </p>
              </div>
            </div>
            <div className="mt-3">
              <EtiquetaEstado estado={ESTADO_EPOCAS} />
            </div>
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
