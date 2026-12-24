import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { obtenerCapitulo, paginasDeLectura } from "@/lib/estudiar/biblia";
import { actualizar, comprobar } from "../scripts/biblia/ortografia.mjs";

const LIBROS = [
  {
    slug: "mateo",
    nombre: "Mateo",
    abreviatura: "Mt",
    capitulos: [
      25, 23, 17, 25, 48, 34, 29, 34, 38, 42, 30, 50, 58, 36, 39, 28, 26, 35, 30, 34, 46, 46, 39,
      51, 46, 75, 66, 20,
    ],
    versiculos: 1070,
  },
  {
    slug: "lucas",
    nombre: "Lucas",
    abreviatura: "Lc",
    capitulos: [
      80, 52, 38, 44, 39, 49, 50, 56, 62, 42, 54, 59, 35, 35, 32, 31, 37, 43, 48, 47, 38, 71, 56,
      53,
    ],
    versiculos: 1151,
  },
  {
    slug: "marcos",
    nombre: "Marcos",
    abreviatura: "Mc",
    capitulos: [45, 28, 35, 40, 43, 56, 37, 39, 49, 52, 33, 44, 37, 72, 47, 20],
    versiculos: 677,
  },
  {
    slug: "juan",
    nombre: "Juan",
    abreviatura: "Jn",
    capitulos: [51, 25, 36, 54, 47, 72, 53, 59, 41, 42, 56, 50, 38, 31, 27, 33, 26, 40, 42, 31, 25],
    versiculos: 879,
  },
  {
    slug: "hechos",
    nombre: "Hechos",
    abreviatura: "Hch",
    capitulos: [
      26, 47, 26, 37, 42, 15, 59, 40, 43, 48, 30, 25, 52, 27, 41, 40, 34, 28, 40, 38, 40, 30, 35,
      27, 27, 32, 44, 31,
    ],
    versiculos: 1004,
  },
  {
    slug: "romanos",
    nombre: "Romanos",
    abreviatura: "Rom",
    capitulos: [32, 29, 31, 25, 21, 23, 25, 39, 33, 21, 36, 21, 14, 23, 33, 27],
    versiculos: 433,
  },
  {
    slug: "1-corintios",
    nombre: "1 Corintios",
    abreviatura: "1 Co",
    capitulos: [31, 16, 23, 21, 13, 20, 40, 13, 27, 33, 34, 31, 13, 40, 58, 24],
    versiculos: 437,
  },
  {
    slug: "2-corintios",
    nombre: "2 Corintios",
    abreviatura: "2 Co",
    capitulos: [23, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 13],
    versiculos: 255,
  },
  {
    slug: "galatas",
    nombre: "Gálatas",
    abreviatura: "Gál",
    capitulos: [24, 21, 29, 31, 26, 18],
    versiculos: 149,
  },
];

it("las páginas de lectura son las de los libros completos", () => {
  const cuantas = LIBROS.reduce((total, l) => total + l.capitulos.length, 0);
  expect(paginasDeLectura()).toHaveLength(cuantas);
});

describe.each(LIBROS)(
  "$nombre completo",
  ({ slug, nombre, abreviatura, capitulos, versiculos }) => {
    const fuente = readFileSync(`data/fuentes/torres-amat-1882-${slug}.tsv`, "utf8")
      .trimEnd()
      .split("\n")
      .slice(1)
      .map((l) => l.split("\t") as [string, string, string]);
    const { revisadas } = JSON.parse(readFileSync(`scripts/biblia/${slug}.json`, "utf8")) as {
      revisadas: Record<string, [string, string][]>;
    };

    it("tiene todos sus capítulos y versículos, en orden", () => {
      capitulos.forEach((cuantos, i) => {
        const numeros = obtenerCapitulo(slug, String(i + 1))?.capitulo.versiculos.map((v) => v.n);
        expect(numeros).toEqual(Array.from({ length: cuantos }, (_, k) => k + 1));
      });
      expect(obtenerCapitulo(slug, String(capitulos.length + 1))).toBeNull();
    });

    it("lo que se ve sale, sin cambiar palabras, de la copia del libro impreso", () => {
      expect(fuente).toHaveLength(versiculos);
      for (const [cita, , impreso] of fuente) {
        const ref = cita.replace(`${abreviatura} `, "");
        const [c = "", n] = ref.split(",");
        const texto = obtenerCapitulo(slug, c)?.capitulo.versiculos[Number(n) - 1]?.texto ?? "";
        expect(texto).toBe(actualizar(impreso, revisadas[ref]));
        expect(() => comprobar(impreso, texto)).not.toThrow();
        expect(texto.split("*").length % 2, `cursivas de ${cita}`).toBe(1);
        expect(texto).not.toMatch(/Jehov|[áéóú] (?=\p{L})(?<=(^| )[áéóú] )/iu);
      }
    });

    it("coincide con los versículos que ya usa «Hablando con Dios»", () => {
      const base = JSON.parse(readFileSync("data/versiculos.json", "utf8")) as {
        versiculos: { opciones: { ref: string; refEdicion?: string; texto: string }[] }[];
      };
      const suyos = base.versiculos
        .flatMap((t) => t.opciones)
        .filter((o) => o.ref.startsWith(`${nombre} `));
      // De Hechos, «Hablando con Dios» todavía no usa ningún versículo.
      if (!["hechos", "romanos", "1-corintios", "2-corintios", "galatas"].includes(slug))
        expect(suyos.length).toBeGreaterThan(0);
      for (const o of suyos) {
        const [c = "", rango = ""] = (o.refEdicion ?? o.ref).replace(`${nombre} `, "").split(":");
        const [desde = 0, hasta = desde] = rango.split("-").map(Number);
        const texto = obtenerCapitulo(slug, c)
          ?.capitulo.versiculos.slice(desde - 1, hasta)
          .map((v) => v.texto.replaceAll("*", ""))
          .join(" ");
        // Un versículo puede empezar con mayúscula en medio de la frase: no cuenta como diferencia.
        const impreso = `${texto?.replace(/[:;,]$/, ".").toLowerCase()} `;
        // La cita puede terminar antes del último versículo, pero siempre al final de una frase.
        expect(impreso.startsWith(`${o.texto.toLowerCase()} `), o.ref).toBe(true);
      }
    });
  },
);

describe("controles del texto", () => {
  it("no inventa capítulos ni libros", () => {
    for (const [l, c] of [
      ["marcos", "17"],
      ["marcos", "0"],
      ["marcos", "01"],
      ["apocalipsis", "1"],
    ] as const) {
      expect(obtenerCapitulo(l, c)).toBeNull();
    }
  });

  it("el control detecta una palabra cambiada", () => {
    expect(() => comprobar("Dijo Jesus: ten fe", "Dijo Jesús: ten paz")).toThrow();
  });
});

describe("quiz de cada capítulo", async () => {
  const { capitulosConQuiz, obtenerQuizCapitulo } = await import("@/lib/estudiar/quiz-capitulos");
  const { mensajeResultado } = await import("@/lib/estudiar/quiz");

  it.each(LIBROS)("$nombre: 5 preguntas en cada capítulo", ({ slug, capitulos }) => {
    expect(capitulosConQuiz(slug)).toEqual(capitulos.map((_, i) => i + 1));
    for (const n of capitulosConQuiz(slug)) {
      expect(obtenerQuizCapitulo(slug, String(n))?.preguntas).toHaveLength(5);
    }
  });

  it.each(LIBROS)(
    "$nombre: cada respuesta señala versículos que existen, y es borrador",
    ({ slug, abreviatura, capitulos }) => {
      for (const n of capitulosConQuiz(slug)) {
        const quiz = obtenerQuizCapitulo(slug, String(n))!;
        expect(quiz.estado).toBe("borrador_ia");
        for (const p of quiz.preguntas) {
          const [cap = "", rango = ""] = p.versiculos.split(",");
          const [desde, hasta = desde] = rango.split("-").map(Number);
          expect(cap).toBe(String(n));
          expect(desde).toBeLessThanOrEqual(hasta!);
          expect(hasta).toBeLessThanOrEqual(capitulos[n - 1]!);
          expect(p.explicacion).toContain(`(${abreviatura} ${p.versiculos})`);
        }
      }
    },
  );

  it("el mensaje final invita a volver al capítulo", () => {
    expect(mensajeResultado(4, 5, true)).toMatch(/Muy bien/);
    expect(mensajeResultado(3, 5, true)).toMatch(/leer el capítulo/);
  });
});
