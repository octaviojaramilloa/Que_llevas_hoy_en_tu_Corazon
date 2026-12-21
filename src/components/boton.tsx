import type { ComponentProps } from "react";

const ESTILOS = {
  primario:
    "bg-azul text-sobre-azul font-semibold px-6 hover:bg-azul-oscuro disabled:bg-azul-desactivado disabled:cursor-default",
  secundario:
    "bg-transparent text-texto-suave font-medium px-5 border-[1.5px] border-borde hover:bg-campo",
} as const;

interface BotonProps extends ComponentProps<"button"> {
  variante?: keyof typeof ESTILOS;
}

/** Botón redondeado de la app. Altura mínima de 44 px para que sea fácil de tocar en el celular. */
export function Boton({
  variante = "primario",
  className = "",
  type = "button",
  ...props
}: BotonProps) {
  return (
    <button
      type={type}
      className={`min-h-11 cursor-pointer rounded-full text-[14.5px] transition-[background,transform] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul ${ESTILOS[variante]} ${className}`}
      {...props}
    />
  );
}
