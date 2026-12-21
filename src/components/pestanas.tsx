"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PESTANAS = [
  { href: "/", etiqueta: "Hablando con Dios", icono: "🙏" },
  { href: "/estudiar", etiqueta: "Estudiar la Biblia", icono: "📖" },
] as const;

/** Navegación principal de la app: una pestaña por sección. */
export function Pestanas() {
  const ruta = usePathname();

  return (
    <nav aria-label="Secciones de la app" className="mb-8">
      <ul className="flex gap-1 rounded-full bg-superficie/80 p-1 shadow-suave">
        {PESTANAS.map(({ href, etiqueta, icono }) => {
          const activa = href === "/" ? ruta === "/" : ruta.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={activa ? "page" : undefined}
                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul ${
                  activa
                    ? "bg-azul text-sobre-azul"
                    : "text-texto-suave hover:bg-campo hover:text-texto"
                }`}
              >
                <span aria-hidden="true">{icono}</span>
                {etiqueta}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
