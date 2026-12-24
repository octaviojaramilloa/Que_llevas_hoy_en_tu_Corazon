import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { bloquesSchema } from "@/lib/estudiar/bloques-esquema";
import { estadoDeConjunto, etiquetaEstado, GRUPOS, RELACIONES } from "@/lib/estudiar/modelos";
import { avanzarQuiz, mensajeResultado, QUIZ_INICIAL, type EstadoQuiz } from "@/lib/estudiar/quiz";

const leer = (ruta: string): unknown => JSON.parse(readFileSync(ruta, "utf8"));

const libroCatalogoSchema = z.object({
  id: z.number().int(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  nombre: z.string().min(1),
  abreviatura: z.string().min(1).max(8),
  testamento: z.enum(["AT", "NT"]),
  grupo: z.enum(GRUPOS.map((g) => g.grupo) as [string, ...string[]]),
  es_deuterocanonico: z.boolean(),
  capitulos: z.number().int().min(1).max(150),
  nota_numeracion: z.string().optional(),
});
const catalogo = z.array(libroCatalogoSchema).parse(leer("data/estudiar/libros.json"));

const contenidoSchema = z.object({
  slug: z.string(),
  subtitulo: z.string().min(1),
  ficha: z
    .array(
      z.object({
        orden: z.number().int().min(0).max(7),
        titulo: z.string().min(1),
        contenido: bloquesSchema,
      }),
    )
    .min(7),
  preguntas_grupo: z.array(z.string().min(1)).min(1),
  breve: z.object({
    tipo: z.string().min(1),
    epoca: z.string().min(1),
    participantes: z.string().min(1),
    ensenanzas: z.array(z.string().min(1)).min(1),
  }),
  conexiones: z.array(
    z.object({
      orden: z.number().int().min(1),
      desde: z.string().min(3),
      hasta: z.string().min(3),
      tipo: z.enum(Object.keys(RELACIONES) as [string, ...string[]]),
      nota: z.string().min(1),
      es_lectura_de_tradicion: z.boolean(),
      tema: z.string().optional(),
    }),
  ),
  camino: z
    .array(
      z.object({
        orden: z.number().int().min(1),
        titulo: z.string().min(1),
        referencias: z.array(z.string().min(1)).min(1),
        idea: z.string().min(1),
        pregunta: z.string().min(1),
        oracion: z.string().min(1),
      }),
    )
    .min(1),
  quiz: z
    .array(
      z
        .object({
          orden: z.number().int().min(1),
          enunciado: z.string().min(1),
          opciones: z.array(z.string().min(1)).min(2).max(6),
          correcta: z.number().int().min(0),
          explicacion: z.string().min(1),
        })
        .refine((q) => q.correcta < q.opciones.length, "la respuesta correcta no existe"),
    )
    .min(1),
});
const archivos = readdirSync("data/estudiar/libros").filter((f) => f.endsWith(".json"));
const contenidos = archivos.map((f) => contenidoSchema.parse(leer(`data/estudiar/libros/${f}`)));

describe("catálogo de libros (Biblia católica)", () => {
  it("tiene 73 libros: 46 del Antiguo y 27 del Nuevo Testamento", () => {
    expect(catalogo).toHaveLength(73);
    expect(catalogo.filter((l) => l.testamento === "AT")).toHaveLength(46);
    expect(catalogo.filter((l) => l.testamento === "NT")).toHaveLength(27);
  });

  it("incluye los 7 deuterocanónicos", () => {
    const deutero = catalogo.filter((l) => l.es_deuterocanonico).map((l) => l.slug);
    expect(deutero.sort()).toEqual(
      ["1-macabeos", "2-macabeos", "baruc", "eclesiastico", "judit", "sabiduria", "tobias"].sort(),
    );
  });

  it("está en orden canónico, sin slugs ni abreviaturas repetidas", () => {
    expect(catalogo.map((l) => l.id)).toEqual(Array.from({ length: 73 }, (_, i) => i + 1));
    expect(new Set(catalogo.map((l) => l.slug)).size).toBe(73);
    expect(new Set(catalogo.map((l) => l.abreviatura)).size).toBe(73);
  });

  it("tiene la cantidad de capítulos de libros conocidos", () => {
    const capitulos = Object.fromEntries(catalogo.map((l) => [l.slug, l.capitulos]));
    expect(capitulos).toMatchObject({
      genesis: 50,
      salmos: 150,
      eclesiastico: 51,
      isaias: 66,
      mateo: 28,
      apocalipsis: 22,
    });
  });

  it("avisa de la numeración distinta en Salmos", () => {
    expect(catalogo.find((l) => l.slug === "salmos")?.nota_numeracion).toMatch(/numeración/);
  });
});

describe("contenido de los libros", () => {
  it("trae los 12 libros del prototipo los cuatro Evangelios y Hechos, todos en el catálogo", () => {
    expect(contenidos).toHaveLength(21);
    const slugs = new Set(catalogo.map((l) => l.slug));
    for (const c of contenidos) expect(slugs.has(c.slug)).toBe(true);
  });

  it("no trae HTML ni citas textuales de versículos (edición desconocida)", () => {
    for (const f of archivos) {
      const texto = readFileSync(`data/estudiar/libros/${f}`, "utf8");
      expect(texto, f).not.toMatch(/<[a-z/]/i);
      expect(texto, f).not.toMatch(/[«»]/);
    }
  });

  it("cada ficha tiene las 7 cajas en orden", () => {
    for (const c of contenidos) {
      const fijas = c.ficha.filter((caja) => caja.orden > 0).map((caja) => caja.orden);
      expect(fijas, c.slug).toEqual([1, 2, 3, 4, 5, 6, 7]);
    }
  });

  it("marca como lectura de la Tradición las conexiones de tipo 'lo cumple'", () => {
    for (const c of contenidos) {
      for (const x of c.conexiones.filter((x) => x.tipo === "lo_cumple")) {
        expect(x.es_lectura_de_tradicion, `${c.slug} ${x.desde}`).toBe(true);
      }
    }
  });

  it("conserva las marcas 'por verificar' del prototipo", () => {
    const todo = archivos.map((f) => readFileSync(`data/estudiar/libros/${f}`, "utf8")).join("");
    expect(todo).toMatch(/por verificar/);
  });
});

describe("estado del contenido", () => {
  it("nunca muestra un borrador de IA como aprobado", () => {
    expect(etiquetaEstado("borrador_ia")).toMatch(/Borrador IA/);
    expect(etiquetaEstado("en_revision")).toMatch(/revisión/);
    expect(etiquetaEstado("aprobado")).toBeNull();
  });

  it("si una sola parte es borrador, el libro entero cuenta como borrador", () => {
    expect(estadoDeConjunto(["aprobado", "borrador_ia", "aprobado"])).toBe("borrador_ia");
    expect(estadoDeConjunto(["aprobado", "en_revision"])).toBe("en_revision");
    expect(estadoDeConjunto(["aprobado", "aprobado"])).toBe("aprobado");
  });
});

describe("quiz", () => {
  const jugar = (respuestas: number[], correctas: number[]): EstadoQuiz =>
    respuestas.reduce(
      (estado, opcion, i) =>
        avanzarQuiz(avanzarQuiz(estado, { tipo: "responder", opcion, correcta: correctas[i]! }), {
          tipo: "siguiente",
        }),
      QUIZ_INICIAL,
    );

  it("cuenta bien el puntaje", () => {
    const final = jugar([1, 0, 2, 3, 1], [1, 2, 2, 3, 0]);
    expect(final).toEqual({ indice: 5, aciertos: 3, elegida: null });
  });

  it("solo cuenta la primera respuesta de cada pregunta", () => {
    let e = avanzarQuiz(QUIZ_INICIAL, { tipo: "responder", opcion: 0, correcta: 1 });
    e = avanzarQuiz(e, { tipo: "responder", opcion: 1, correcta: 1 });
    expect(e).toEqual({ indice: 0, aciertos: 0, elegida: 0 });
  });

  it("no avanza sin responder, y repetir vuelve a empezar", () => {
    expect(avanzarQuiz(QUIZ_INICIAL, { tipo: "siguiente" })).toBe(QUIZ_INICIAL);
    expect(avanzarQuiz(jugar([1, 1], [1, 1]), { tipo: "repetir" })).toEqual(QUIZ_INICIAL);
  });

  it("felicita si falla 2 o menos", () => {
    expect(mensajeResultado(6, 8)).toMatch(/Muy bien/);
    expect(mensajeResultado(5, 8)).toMatch(/repite/);
  });
});

describe("gráfico de arcos", async () => {
  const { calcularArcos, ordenarPorOrdenBiblico, LIENZO } = await import("@/lib/estudiar/arcos");
  const fs = await import("node:fs");
  const libros = fs
    .readdirSync("data/estudiar/libros")
    .map((f) => JSON.parse(fs.readFileSync(`data/estudiar/libros/${f}`, "utf8")));
  const comoConexiones = (l: { conexiones: Record<string, unknown>[] }) =>
    l.conexiones.map(
      (c) => ({ ...c, esLecturaDeTradicion: false, estado: "borrador_ia" }) as never,
    );

  it("ordena por capítulo y versículo del libro", () => {
    const eclo = libros.find((l) => l.slug === "eclesiastico");
    const orden = ordenarPorOrdenBiblico(comoConexiones(eclo)).map(
      (c: { desde: string }) => c.desde,
    );
    expect(orden).toEqual(["Sir 3,30", "Sir 9,8-9", "Sir 24,1-12", "Sir 24,1-12", "Sir 44–50"]);
  });

  it.each(libros.map((l) => [l.slug, l]))(
    "%s: arcos anidados, sin cruzarse y dentro del dibujo",
    (_, l) => {
      const { arcos } = calcularArcos(comoConexiones(l));
      expect(arcos).toHaveLength(l.conexiones.length);
      for (const a of arcos) {
        expect(a.origen.x).toBeLessThan(a.destino.x);
        expect(a.origen.x).toBeGreaterThanOrEqual(20);
        expect(a.destino.x).toBeLessThanOrEqual(LIENZO.ancho - 20);
        // El punto más alto del medio círculo cabe en el dibujo.
        expect(LIENZO.base - (a.destino.x - a.origen.x) / 2).toBeGreaterThan(0);
      }
      for (const a of arcos)
        for (const b of arcos) {
          if (a === b) continue;
          const cruzan =
            (a.origen.x < b.origen.x && b.origen.x < a.destino.x && a.destino.x < b.destino.x) ||
            (b.origen.x < a.origen.x && a.origen.x < b.destino.x && b.destino.x < a.destino.x);
          expect(cruzan).toBe(false);
        }
    },
  );
});

describe("texto de los pasajes (Torres Amat 1882)", async () => {
  const { obtenerPasaje, EDICION_PASAJES } = await import("@/lib/estudiar/pasajes");
  const fs = await import("node:fs");
  const refs = new Set<string>();
  for (const f of fs.readdirSync("data/estudiar/libros")) {
    const l = JSON.parse(fs.readFileSync(`data/estudiar/libros/${f}`, "utf8"));
    for (const c of l.conexiones) refs.add(c.desde).add(c.hasta);
  }
  // Pasajes de capítulos enteros (o casi): no se copian, se invita a leerlos en la Biblia.
  const esLargo = (r: string) => r.includes("–") || !r.includes(",") || r === "Hb 11,1-40";

  it("el versículo clave de cada libro se puede leer en la ficha", () => {
    expect(contenidos).toHaveLength(21);
    for (const c of contenidos) {
      const caja = c.ficha.find((f) => f.orden === 6)!;
      const citas = caja.contenido.flatMap((b) => (b.tipo === "etiquetas" ? b.etiquetas : []));
      expect(citas.length, c.slug).toBeGreaterThan(0);
      for (const cita of citas) expect(obtenerPasaje(cita), cita).toBeDefined();
    }
    expect(obtenerPasaje("Sal 23,1")?.refEdicion).toBe("Sal 22,1");
  });

  it("dice de qué edición católica sale", () => {
    expect(EDICION_PASAJES).toMatch(/Torres Amat \(1882\)/);
  });

  it.each([...refs].map((r) => [r]))("%s tiene su texto, o es un pasaje largo", (r) => {
    const p = obtenerPasaje(r);
    if (esLargo(r)) {
      expect(p).toBeUndefined();
      return;
    }
    expect(p).toBeDefined();
    const numeros = p!.versiculos.map((v) => v.n);
    // Versículos seguidos, sin saltos ni repetidos.
    numeros.forEach((n, i) => i > 0 && expect(n).toBe(numeros[i - 1] + 1));
    for (const v of p!.versiculos) {
      expect(v.texto).not.toMatch(/jehov[aá]/i);
      // Ortografía actualizada: ya no quedan "á", "ó", "Christo" sueltos del libro de 1882.
      expect(v.texto).not.toMatch(/(^|\s)[áóé](\s|$)|Christo|\bfué\b/);
    }
  });
});

describe("épocas y autor", async () => {
  const { EPOCAS, epocaDelLibro } = await import("@/lib/estudiar/epocas");

  it("las épocas van de los patriarcas a Cristo", () => {
    expect(EPOCAS[0]?.nombre).toBe("Patriarcas");
    expect(EPOCAS.at(-1)?.nombre).toBe("Cristo");
  });

  it("Eclesiástico se escribió en el helenismo, por Jesús ben Sirá", () => {
    const e = epocaDelLibro("eclesiastico");
    expect(e?.epoca).toBe("Helenismo");
    expect(e?.autor.nombre).toBe("Jesús ben Sirá");
  });
});

describe("versículo para aprender en cada paso del Camino", async () => {
  const { versiculoDelPaso } = await import("@/lib/estudiar/versiculos-camino");
  const { obtenerPasaje } = await import("@/lib/estudiar/pasajes");

  it.each([
    "mateo",
    "marcos",
    "lucas",
    "juan",
    "hechos",
    "romanos",
    "1-corintios",
    "2-corintios",
    "galatas",
  ])("%s: cada paso tiene el suyo, con texto", (slug) => {
    const libro = contenidos.find((c) => c.slug === slug)!;
    for (const paso of libro.camino) {
      const cita = versiculoDelPaso(slug, paso.orden);
      expect(cita, `paso ${paso.orden}`).toBeDefined();
      expect(obtenerPasaje(cita!), cita).toBeDefined();
    }
  });

  it("el paso del agua viva enseña Jn 4,15", () => {
    expect(versiculoDelPaso("juan", 2)).toBe("Jn 4,15");
  });
});
