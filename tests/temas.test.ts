import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sinParejasRepetidas } from "@/lib/estudiar/temas";

describe("parejas de pasajes en un tema", () => {
  it("quita la misma pareja al revés y deja la primera", () => {
    const a = { desde: "Pr 8,22-31", hasta: "Sir 24,1-12" };
    const b = { desde: "Pr 8,22-31", hasta: "Jn 1,1-14" };
    const alReves = { desde: "Sir 24,1-12", hasta: "Pr 8,22-31" };
    expect(sinParejasRepetidas([a, b, alReves])).toEqual([a, b]);
  });

  it("La Sabiduría pasa de 10 a 9 conexiones", () => {
    const delTema = ["job", "proverbios", "sabiduria", "eclesiastico"].flatMap((slug) => {
      const libro = JSON.parse(readFileSync(`data/estudiar/libros/${slug}.json`, "utf8")) as {
        conexiones: { desde: string; hasta: string; tema?: string }[];
      };
      return libro.conexiones.filter((c) => c.tema === "la-sabiduria");
    });
    expect(delTema).toHaveLength(10);
    expect(sinParejasRepetidas(delTema)).toHaveLength(9);
  });
});
