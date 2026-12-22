import type { ComponentProps } from "react";

const ESTILO_CAMPO =
  "min-h-12 w-full rounded-2xl border-[1.5px] border-borde bg-campo px-3.5 text-[15px] text-texto placeholder:text-texto-suave focus:border-azul focus:ring-[3px] focus:ring-azul/15 focus:outline-none";

/** Campo de texto con su etiqueta. Marca "(opcional)" cuando no es obligatorio. */
export function Campo({
  etiqueta,
  ayuda,
  id,
  required,
  ...props
}: ComponentProps<"input"> & { etiqueta: string; ayuda?: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-semibold text-texto">
        {etiqueta}
        {!required && <span className="font-normal text-texto-suave"> (opcional)</span>}
      </label>
      <input
        id={id}
        name={id}
        required={required}
        aria-describedby={ayuda ? `${id}-ayuda` : undefined}
        className={ESTILO_CAMPO}
        {...props}
      />
      {ayuda && (
        <p id={`${id}-ayuda`} className="mt-1 text-[12.5px] text-texto-suave">
          {ayuda}
        </p>
      )}
    </div>
  );
}

/** Mensaje después de enviar un formulario: error (rojo) o listo (verde). */
export function AvisoFormulario({ tipo, children }: { tipo: "ok" | "error"; children: string }) {
  return (
    <p
      role={tipo === "error" ? "alert" : "status"}
      className={`mt-3 rounded-xl px-3.5 py-2.5 text-[13.5px] ${
        tipo === "error" ? "bg-error-fondo text-error" : "bg-verde-fondo text-verde"
      }`}
    >
      {children}
    </p>
  );
}
