import { EDICION_PASAJES, VERSICULOS_A_LA_VISTA, type Pasaje } from "@/lib/estudiar/pasajes-vista";

/** Los dos pasajes, uno después del otro, con su texto de la Torres Amat (1882). */
export function LeeLosDos({
  desde,
  hasta,
  pasajes,
}: {
  desde: string;
  hasta: string;
  pasajes: Record<string, Pasaje>;
}) {
  return (
    <div className="mt-3 rounded-[14px] bg-cita p-3.5">
      <p className="text-[13.5px] font-semibold text-texto">Lee los dos pasajes</p>
      <ol className="mt-2 space-y-3">
        {[desde, hasta].map((ref, i) => (
          <li key={`${i}-${ref}`}>
            <TextoPasaje referencia={ref} numero={i + 1} pasaje={pasajes[ref]} />
          </li>
        ))}
      </ol>
      {(pasajes[desde] || pasajes[hasta]) && (
        <p className="mt-3 text-[12.5px] text-texto-suave">Texto: {EDICION_PASAJES}.</p>
      )}
    </div>
  );
}

function TextoPasaje({
  referencia,
  numero,
  pasaje,
}: {
  referencia: string;
  numero: number;
  pasaje: Pasaje | undefined;
}) {
  const titulo = (
    <p className="text-[14.5px] font-semibold text-azul">
      {numero}. {referencia}
      {pasaje?.refEdicion && (
        <span className="ml-1.5 text-[12.5px] font-normal text-texto-suave">
          (en esta edición: <span className="whitespace-nowrap">{pasaje.refEdicion}</span>)
        </span>
      )}
    </p>
  );

  if (!pasaje) {
    return (
      <>
        {titulo}
        <p className="mt-0.5 text-[13.5px] text-texto-suave">Léelo completo en tu Biblia.</p>
      </>
    );
  }

  const texto = <Versiculos pasaje={pasaje} />;
  if (pasaje.versiculos.length <= VERSICULOS_A_LA_VISTA) {
    return (
      <>
        {titulo}
        {texto}
      </>
    );
  }
  return (
    <>
      {titulo}
      <details className="mt-0.5">
        <summary className="cursor-pointer text-[13.5px] font-medium text-azul">
          Leer los {pasaje.versiculos.length} versículos
        </summary>
        {texto}
      </details>
    </>
  );
}

function Versiculos({ pasaje }: { pasaje: Pasaje }) {
  const conNumero = pasaje.versiculos.length > 1;
  return (
    <p className="mt-1 text-[15px] leading-relaxed text-texto">
      {pasaje.versiculos.map((v) => (
        <span key={v.n}>
          {conNumero && (
            <sup className="mr-0.5 text-[11px] font-semibold text-texto-suave">{v.n}</sup>
          )}
          {v.texto}{" "}
        </span>
      ))}
    </p>
  );
}
