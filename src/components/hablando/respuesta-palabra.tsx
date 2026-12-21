import { Tarjeta } from "@/components/tarjeta";
import type { RespuestaPalabra as Respuesta } from "@/lib/responder";

/** Muestra el versículo, la reflexión y la oración que salieron de la base curada. */
export function RespuestaPalabra({ respuesta }: { respuesta: Respuesta }) {
  return (
    <Tarjeta aria-live="polite" aria-label="Tu pasaje de hoy">
      <span className="mb-3.5 inline-block rounded-full bg-etiqueta px-3.5 py-[5px] text-[11.5px] font-bold tracking-[0.02em] text-azul">
        {respuesta.tema}
      </span>
      <blockquote className="mb-2.5 rounded-[18px] bg-cita px-5 py-[18px] text-[17.5px] leading-relaxed font-semibold text-texto">
        “{respuesta.texto}”
      </blockquote>
      <p className="mb-[18px] text-[12.5px] text-azul-suave">
        <span className="font-bold">{respuesta.referencia}</span> · {respuesta.edicion}
        {respuesta.refEdicion && <> (en esa edición: {respuesta.refEdicion})</>}
      </p>
      <p className="mb-2.5 text-[15px] font-semibold text-texto">{respuesta.apertura}</p>
      <p className="mb-2 text-[14.5px] text-texto-medio">{respuesta.reflexion}</p>
      <p className="mb-1 text-[13.5px] text-texto-muy-tenue italic">{respuesta.cierre}</p>
      <p className="mt-3 rounded-2xl bg-oracion px-4 py-3.5 text-[14px] text-azul italic">
        {respuesta.oracion}
      </p>
      <p className="mt-4 text-[11.5px] leading-relaxed text-texto-suave">
        Texto de una Biblia católica para acompañar tu búsqueda; te invitamos a leer el pasaje
        completo en tu Biblia (Biblia de Jerusalén, Latinoamericana, etc.) para el contexto pleno.
      </p>
    </Tarjeta>
  );
}
