import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { armarTemas, contarConexiones, librosDelTema } from "@/lib/estudiar/temas";

const leer = (ruta: string) => JSON.parse(readFileSync(ruta, "utf8"));
const libros: { id: number; slug: string; nombre: string }[] = leer("data/estudiar/libros.json");
const temas = leer("data/estudiar/temas.json").map(
  (t: { slug: string; nombre: string }, i: number) => ({ id: i + 1, estado: "borrador_ia", ...t }),
);

// Las mismas filas que deja `npm run sembrar` en Supabase, armadas desde los archivos.
const filas = readdirSync("data/estudiar/libros").flatMap((f) => {
  const contenido = leer(`data/estudiar/libros/${f}`);
  const libroId = libros.find((l) => l.slug === contenido.slug)!.id;
  return contenido.conexiones.map((c: Record<string, unknown>) => ({
    id: libroId * 100 + Number(c.orden),
    libro_id: libroId,
    orden: c.orden,
    desde_ref: c.desde,
    hasta_ref: c.hasta,
    tipo: c.tipo,
    nota: c.nota,
    es_lectura_de_tradicion: c.es_lectura_de_tradicion,
    estado: "borrador_ia",
    tema: c.tema,
  }));
});
const enlaces = filas
  .filter((c) => c.tema)
  .map((c) => ({
    conexion_id: c.id,
    tema_id: temas.find((t: { slug: string }) => t.slug === c.tema)?.id,
  }));
const armados = armarTemas(temas, enlaces, filas, libros);

describe("vista por tema", () => {
  it("cada tema que nombra una conexión existe", () => {
    for (const e of enlaces) expect(e.tema_id).toBeDefined();
  });

  it("muestra los 4 temas, todos con conexiones", () => {
    expect(armados.map((t) => [t.slug, t.conexiones.length])).toEqual([
      ["la-sabiduria", 9],
      ["la-limosna", 1],
      ["la-mirada-y-el-corazon", 1],
      ["los-antepasados-fieles", 1],
    ]);
  });

  it("no repite la misma pareja de pasajes al revés", () => {
    const parejas = armados[0]!.conexiones.map((c) => [c.desde, c.hasta].sort().join());
    expect(new Set(parejas).size).toBe(parejas.length);
    const repetida = armados[0]!.conexiones.filter(
      (c) => [c.desde, c.hasta].sort().join() === "Pr 8,22-31,Sir 24,1-12",
    );
    expect(repetida.map((c) => c.libro.slug)).toEqual(["proverbios"]);
  });

  it("sigue el orden de los libros de la Biblia", () => {
    expect(librosDelTema(armados[0]!)).toEqual([
      "Job",
      "Proverbios",
      "Sabiduría",
      "Eclesiástico (Sirácida)",
    ]);
  });

  it("no muestra un tema sin conexiones", () => {
    expect(armarTemas(temas, [], filas, libros)).toEqual([]);
  });

  it("cuenta en singular y en plural", () => {
    expect(contarConexiones(1)).toBe("1 conexión");
    expect(contarConexiones(9)).toBe("9 conexiones");
  });
});
