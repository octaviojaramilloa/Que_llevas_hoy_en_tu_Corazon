"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PESTANAS = [
  { ruta: "", etiqueta: "Ficha" },
  { ruta: "/mapa", etiqueta: "Mapa" },
  { ruta: "/camino", etiqueta: "Camino" },
  { ruta: "/quiz", etiqueta: "Quiz" },
] as const;

/** Las pestañas de cada libro; "Leer" sale solo si ya está el libro completo. Cada una es una página propia (se puede compartir el enlace). */
export function PestanasLibro({
  slug,
  seLee,
  conPersonajes,
}: {
  slug: string;
  seLee: boolean;
  conPersonajes: boolean;
}) {
  const ruta = usePathname();
  const base = `/estudiar/${slug}`;
  const lectura = `/estudiar/leer/${slug}/`;
  const pestanas = [
    ...[
      ...PESTANAS,
      ...(conPersonajes ? [{ ruta: "/personajes", etiqueta: "Personajes" }] : []),
    ].map(({ ruta: sufijo, etiqueta }) => ({
      etiqueta,
      href: base + sufijo,
      activa: ruta === base + sufijo,
    })),
    ...(seLee ? [{ etiqueta: "Leer", href: `${lectura}1`, activa: ruta.startsWith(lectura) }] : []),
  ];

  return (
    <nav aria-label="Secciones del libro" className="mb-6">
      <ul className="flex gap-1 rounded-full bg-superficie/80 p-1 shadow-suave">
        {pestanas.map(({ etiqueta, href, activa }) => {
          return (
            <li key={etiqueta} className="flex-auto">
              <Link
                href={href}
                aria-current={activa ? "page" : undefined}
                className={`flex min-h-11 items-center justify-center rounded-full px-1 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul ${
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
