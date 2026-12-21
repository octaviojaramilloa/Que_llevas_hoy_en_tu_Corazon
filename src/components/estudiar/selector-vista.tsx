import Link from "next/link";

const VISTAS = [
  { id: "libro", texto: "Por libro", href: "/estudiar" },
  { id: "tema", texto: "Por tema", href: "/estudiar/temas" },
] as const;

/** Los dos botones de arriba: estudiar libro por libro o por tema. */
export function SelectorVista({ activa }: { activa: (typeof VISTAS)[number]["id"] }) {
  return (
    <nav
      aria-label="Cómo quieres estudiar"
      className="mb-6 flex gap-1 rounded-full bg-superficie/80 p-1 shadow-suave"
    >
      {VISTAS.map((v) => {
        const esActiva = v.id === activa;
        return (
          <Link
            key={v.id}
            href={v.href}
            aria-current={esActiva ? "page" : undefined}
            className={`flex min-h-11 flex-1 items-center justify-center rounded-full text-[13.5px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul ${
              esActiva ? "bg-azul text-sobre-azul" : "text-texto-suave hover:text-azul"
            }`}
          >
            {v.texto}
          </Link>
        );
      })}
    </nav>
  );
}
