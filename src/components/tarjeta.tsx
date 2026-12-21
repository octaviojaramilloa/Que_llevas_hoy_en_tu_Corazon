import type { ComponentProps } from "react";

/** Tarjeta blanca redondeada con sombra azulada suave (Cielo sereno). */
export function Tarjeta({ className = "", ...props }: ComponentProps<"section">) {
  return (
    <section
      className={`mb-[18px] rounded-[22px] bg-superficie p-6 shadow-tarjeta ${className}`}
      {...props}
    />
  );
}
