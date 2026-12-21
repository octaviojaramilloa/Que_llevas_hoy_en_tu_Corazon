"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PESTANAS = [
  { ruta: "", etiqueta: "Ficha" },
  { ruta: "/mapa", etiqueta: "Mapa" },
  { ruta: "/camino", etiqueta: "Camino" },
  { ruta: "/quiz", etiqueta: "Quiz" },
] as const;

/** Las cuatro pestañas de cada libro. Cada una es una página propia (se puede compartir el enlace). */
export function PestanasLibro({ slug }: { slug: string }) {
  const ruta = usePathname();
  const base = `/estudiar/${slug}`;

  return (
    <nav aria-label="Secciones del libro" className="mb-6">
      <ul className="grid grid-cols-4 gap-1 rounded-full bg-superficie/80 p-1 shadow-suave">
        {PESTANAS.map(({ ruta: sufijo, etiqueta }) => {
          const href = base + sufijo;
          const activa = ruta === href;
          return (
            <li key={etiqueta}>
              <Link
                href={href}
                aria-current={activa ? "page" : undefined}
                className={`flex min-h-11 items-center justify-center rounded-full px-2 text-[13.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul ${
                  activa
                    ? "bg-azul text-sobre-azul"
                    : "text-texto-suave hover:bg-campo hover:text-texto"
                }`}
              >
                {etiqueta}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
