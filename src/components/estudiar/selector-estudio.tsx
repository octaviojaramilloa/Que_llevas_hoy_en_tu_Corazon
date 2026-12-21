import Link from "next/link";

const OPCIONES = [
  { id: "libro", etiqueta: "Por libro", href: "/estudiar" },
  { id: "tema", etiqueta: "Por tema", href: "/estudiar/temas" },
] as const;

/** Las dos maneras de estudiar: por libro o por tema. */
export function SelectorEstudio({ activo }: { activo: (typeof OPCIONES)[number]["id"] }) {
  return (
    <nav
      aria-label="Cómo quieres estudiar"
      className="mb-6 flex gap-1 rounded-full bg-superficie/80 p-1 shadow-suave"
    >
      {OPCIONES.map(({ id, etiqueta, href }) => (
        <Link
          key={id}
          href={href}
          aria-current={id === activo ? "page" : undefined}
          className={`flex min-h-11 flex-1 items-center justify-center rounded-full text-[13.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul ${
            id === activo
              ? "bg-azul text-sobre-azul"
              : "text-texto-suave hover:bg-campo hover:text-texto"
          }`}
        >
          {etiqueta}
        </Link>
      ))}
    </nav>
  );
}
