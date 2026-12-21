import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pastillas } from "@/components/estudiar/bloques";
import { EtiquetaEstado } from "@/components/estudiar/etiqueta-estado";
import { Tarjeta } from "@/components/tarjeta";
import { obtenerLibro } from "@/lib/estudiar/datos";
import { RELACIONES, type Conexion } from "@/lib/estudiar/modelos";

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
  const { breve, conexiones } = datos;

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
        Pasajes que se conectan con otros libros de la Biblia. Búscalos en tu Biblia y léelos uno al
        lado del otro. Pronto podrás verlos también en un gráfico de arcos.
      </p>
      <Leyenda />

      {conexiones.length === 0 ? (
        <Tarjeta>
          <p className="text-[15px] text-texto-suave">Este libro todavía no tiene conexiones.</p>
        </Tarjeta>
      ) : (
        <ul className="space-y-3">
          {conexiones.map((c) => (
            <li key={c.orden}>
              <TarjetaConexion conexion={c} />
            </li>
          ))}
        </ul>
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

function PuntoRelacion({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-3 flex-none rounded-full"
      style={{ backgroundColor: color }}
    />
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

function TarjetaConexion({ conexion: c }: { conexion: Conexion }) {
  const relacion = RELACIONES[c.tipo];
  return (
    <article
      className="rounded-[18px] border-l-4 bg-superficie p-4 shadow-item"
      style={{ borderLeftColor: relacion.color }}
    >
      <h3 className="text-[15.5px] font-semibold text-texto">
        {c.desde} <span aria-label="se conecta con">↔</span> {c.hasta}
      </h3>
      <p className="mt-1.5 flex items-center gap-1.5 text-[13.5px] font-semibold text-texto-medio">
        <PuntoRelacion color={relacion.color} />
        {relacion.nombre}
      </p>
      <p className="mt-2 text-[14.5px] leading-relaxed text-texto-medio">{c.nota}</p>
      {c.esLecturaDeTradicion && (
        <p className="mt-2 text-[13px] text-texto-suave">
          <strong className="font-semibold">Lectura de la Tradición:</strong> así lo ha leído la
          Iglesia a lo largo de los siglos. Ayuda a orar y a entender, pero no es un dogma.
        </p>
      )}
      <div className="mt-2.5">
        <EtiquetaEstado estado={c.estado} />
      </div>
    </article>
  );
}
