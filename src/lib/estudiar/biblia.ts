import "server-only";
import { z } from "zod";
import hechos from "../../../data/estudiar/biblia/hechos.json";
import romanos from "../../../data/estudiar/biblia/romanos.json";
import corintios1 from "../../../data/estudiar/biblia/1-corintios.json";
import corintios2 from "../../../data/estudiar/biblia/2-corintios.json";
import galatas from "../../../data/estudiar/biblia/galatas.json";
import juan from "../../../data/estudiar/biblia/juan.json";
import lucas from "../../../data/estudiar/biblia/lucas.json";
import marcos from "../../../data/estudiar/biblia/marcos.json";
import mateo from "../../../data/estudiar/biblia/mateo.json";
import { EDICION_PASAJES, type Pasaje } from "./pasajes-vista";

// Libros completos para leer. Cada archivo de data/estudiar/biblia/ se arma con
// scripts/biblia/armar.mjs desde la copia del libro impreso (data/fuentes/). Nunca se escribe a mano.

const libroSchema = z.object({
  slug: z.string().min(1),
  edicion: z.literal(EDICION_PASAJES),
  capitulos: z
    .array(
      z.object({
        n: z.number().int().positive(),
        /** Aviso cuando la numeración es distinta a la de otras Biblias. */
        nota: z.string().min(1).optional(),
        versiculos: z
          .array(z.object({ n: z.number().int().positive(), texto: z.string().min(1) }))
          .min(1),
      }),
    )
    .min(1),
});

const LIBROS = new Map(
  [mateo, marcos, lucas, juan, hechos, romanos, corintios1, corintios2, galatas].map((l) => [
    l.slug,
    libroSchema.parse(l),
  ]),
);

/** Slugs de los libros que ya se pueden leer completos. */
export const LIBROS_PARA_LEER: readonly string[] = [...LIBROS.keys()];

/** Cada página de lectura que existe, para prepararlas de antemano. */
export function paginasDeLectura(): { libro: string; capitulo: string }[] {
  return [...LIBROS.values()].flatMap((l) =>
    l.capitulos.map((c) => ({ libro: l.slug, capitulo: String(c.n) })),
  );
}

/** Un capítulo y cuántos tiene el libro, o null si no existe. */
export function obtenerCapitulo(slug: string, capitulo: string) {
  const libro = LIBROS.get(slug);
  const encontrado = libro?.capitulos.find((c) => String(c.n) === capitulo);
  return libro && encontrado ? { capitulo: encontrado, total: libro.capitulos.length } : null;
}

const SLUG_POR_ABREVIATURA: Record<string, string> = {
  Mt: "mateo",
  Mc: "marcos",
  Lc: "lucas",
  Jn: "juan",
  Hch: "hechos",
  Rom: "romanos",
  "1 Co": "1-corintios",
  "2 Co": "2-corintios",
  Gál: "galatas",
};

/** El texto de una cita corta ("Mc 12,29-30") de un libro completo, sin las marcas de cursiva. */
export function pasajeDeLibro(referencia: string): Pasaje | undefined {
  const m = /^((?:\d )?\p{L}+) (\d+),(\d+)(?:-(\d+))?$/u.exec(referencia);
  if (!m) return undefined;
  const [, abreviatura = "", capitulo = "", desde, hasta = desde] = m;
  const versiculos = obtenerCapitulo(SLUG_POR_ABREVIATURA[abreviatura] ?? "", capitulo)
    ?.capitulo.versiculos.filter((v) => v.n >= Number(desde) && v.n <= Number(hasta))
    .map((v) => ({ n: v.n, texto: v.texto.replaceAll("*", "") }));
  return versiculos?.length ? { versiculos } : undefined;
}
