import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { obtenerCapitulo, paginasDeLectura } from "@/lib/estudiar/biblia";
import { actualizar, comprobar } from "../scripts/biblia/ortografia.mjs";

const CAPITULOS_MARCOS = [45, 28, 35, 40, 43, 56, 37, 39, 49, 52, 33, 44, 37, 72, 47, 20];

const fuente = readFileSync("data/fuentes/torres-amat-1882-marcos.tsv", "utf8")
  .trimEnd()
  .split("\n")
  .slice(1)
  .map((l) => l.split("\t") as [string, string, string]);
const { revisadas } = JSON.parse(readFileSync("scripts/biblia/marcos.json", "utf8")) as {
  revisadas: Record<string, [string, string][]>;
};

describe("Marcos completo", () => {
  it("tiene los 16 capítulos con todos sus versículos, en orden", () => {
    expect(paginasDeLectura()).toHaveLength(16);
    CAPITULOS_MARCOS.forEach((cuantos, i) => {
      const numeros = obtenerCapitulo("marcos", String(i + 1))?.capitulo.versiculos.map((v) => v.n);
      expect(numeros).toEqual(Array.from({ length: cuantos }, (_, k) => k + 1));
    });
  });

  it("lo que se ve sale, sin cambiar palabras, de la copia del libro impreso", () => {
    expect(fuente).toHaveLength(677);
    for (const [cita, , impreso] of fuente) {
      const ref = cita.replace("Mc ", "");
      const [c = "", n] = ref.split(",");
      const texto = obtenerCapitulo("marcos", c)?.capitulo.versiculos[Number(n) - 1]?.texto ?? "";
      expect(texto).toBe(actualizar(impreso, revisadas[ref]));
      expect(() => comprobar(impreso, texto)).not.toThrow();
      expect(texto.split("*").length % 2, `cursivas de ${cita}`).toBe(1);
      expect(texto).not.toMatch(/Jehov|[áéóú] (?=\p{L})(?<=(^| )[áéóú] )/iu);
    }
  });

  it("coincide con los versículos de Marcos que ya usa «Hablando con Dios»", () => {
    const { versiculos } = JSON.parse(readFileSync("data/versiculos.json", "utf8")) as {
      versiculos: { opciones: { ref: string; refEdicion?: string; texto: string }[] }[];
    };
    const deMarcos = versiculos.flatMap((t) => t.opciones).filter((o) => /^Marcos/.test(o.ref));
    expect(deMarcos.length).toBeGreaterThan(0);
    for (const o of deMarcos) {
      const [c = "", n] = (o.refEdicion ?? o.ref).replace("Marcos ", "").split(":");
      const v = obtenerCapitulo("marcos", c)?.capitulo.versiculos[Number(n) - 1];
      expect(v?.texto.replaceAll("*", "")).toBe(o.texto);
    }
  });

  it("no inventa capítulos ni libros", () => {
    for (const [l, c] of [
      ["marcos", "17"],
      ["marcos", "0"],
      ["marcos", "01"],
      ["lucas", "1"],
    ] as const) {
      expect(obtenerCapitulo(l, c)).toBeNull();
    }
  });

  it("el control detecta una palabra cambiada", () => {
    expect(() => comprobar("Dijo Jesus: ten fe", "Dijo Jesús: ten paz")).toThrow();
  });
});

describe("quiz de cada capítulo de Marcos", async () => {
  const { capitulosConQuiz, obtenerQuizCapitulo } = await import("@/lib/estudiar/quiz-capitulos");
  const { mensajeResultado } = await import("@/lib/estudiar/quiz");

  it("hay 5 preguntas en cada uno de los 16 capítulos", () => {
    expect(capitulosConQuiz("marcos")).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    for (const n of capitulosConQuiz("marcos")) {
      expect(obtenerQuizCapitulo("marcos", String(n))?.preguntas).toHaveLength(5);
    }
  });

  it("cada respuesta señala versículos que existen en ese capítulo, y es borrador", () => {
    for (const n of capitulosConQuiz("marcos")) {
      const quiz = obtenerQuizCapitulo("marcos", String(n))!;
      expect(quiz.estado).toBe("borrador_ia");
      for (const p of quiz.preguntas) {
        const [cap = "", rango = ""] = p.versiculos.split(",");
        const [desde, hasta = desde] = rango.split("-").map(Number);
        expect(cap).toBe(String(n));
        expect(desde).toBeLessThanOrEqual(hasta!);
        expect(hasta).toBeLessThanOrEqual(CAPITULOS_MARCOS[n - 1]!);
        expect(p.explicacion).toContain(`(Mc ${p.versiculos})`);
      }
    }
  });

  it("el mensaje final invita a volver al capítulo", () => {
    expect(mensajeResultado(4, 5, true)).toMatch(/Muy bien/);
    expect(mensajeResultado(3, 5, true)).toMatch(/leer el capítulo/);
  });
});
