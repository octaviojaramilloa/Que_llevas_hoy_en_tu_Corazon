import { RELACIONES, type Conexion } from "@/lib/estudiar/modelos";
import { EtiquetaEstado } from "./etiqueta-estado";

export function PuntoRelacion({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-3 flex-none rounded-full"
      style={{ backgroundColor: color }}
    />
  );
}

/** Una conexión entre dos pasajes, con su tipo de relación, su explicación y su estado. */
export function TarjetaConexion({
  conexion: c,
  children,
}: {
  conexion: Conexion;
  children?: React.ReactNode;
}) {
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
      {children}
      <div className="mt-2.5">
        <EtiquetaEstado estado={c.estado} />
      </div>
    </article>
  );
}
