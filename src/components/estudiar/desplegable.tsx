import type { ReactNode } from "react";

interface Props {
  /** Lo que va en el círculo de la izquierda (número de la caja o "?"). */
  marca: string;
  titulo: string;
  abierto?: boolean;
  children: ReactNode;
}

/**
 * Caja que se abre y se cierra al tocarla. Usa <details> del navegador: funciona sin JavaScript,
 * con el teclado y con lectores de pantalla.
 */
export function Desplegable({ marca, titulo, abierto = false, children }: Props) {
  return (
    <details
      open={abierto}
      className="group mb-2.5 rounded-[18px] bg-superficie shadow-item [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-[18px] px-4 py-2 text-[15px] font-semibold text-texto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul">
        <span
          aria-hidden="true"
          className="flex size-7 flex-none items-center justify-center rounded-full bg-etiqueta text-[13px] font-bold text-azul"
        >
          {marca}
        </span>
        <span className="flex-1">{titulo}</span>
        <span
          aria-hidden="true"
          className="text-texto-suave transition-transform group-open:rotate-180"
        >
          ▾
        </span>
      </summary>
      <div className="px-4 pt-1 pb-4">{children}</div>
    </details>
  );
}
