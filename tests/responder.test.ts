import { describe, expect, it, vi } from "vitest";
import { baseVersiculos } from "@/lib/contenido/versiculos";
import { generarRespuesta, mensajeSchema, MENSAJE_MAX_LARGO } from "@/lib/responder";
import { interpretarRespuestaIA } from "@/lib/responder/clasificar-ia";
import { contienePalabra, normalizar } from "@/lib/responder/normalizar";
import { buscarPorPalabrasClave } from "@/lib/responder/palabras-clave";

const temas = baseVersiculos.versiculos;
const sinIA = { preguntar: null };

describe("base de versículos", () => {
  it("carga los 47 temas y 98 versículos curados", () => {
    expect(temas).toHaveLength(47);
    expect(temas.reduce((n, t) => n + t.opciones.length, 0)).toBe(98);
  });

  it("no tiene nombres de tema repetidos", () => {
    const nombres = temas.map((t) => t.tema);
    expect(new Set(nombres).size).toBe(nombres.length);
  });
});

describe("normalizar y palabra completa", () => {
  it("quita tildes y mayúsculas", () => {
    expect(normalizar("Perdí mi CASA")).toBe("perdi mi casa");
  });

  it("solo coincide con palabras completas", () => {
    expect(contienePalabra("tengo paz", "paz")).toBe(true);
    expect(contienePalabra("soy capaz", "paz")).toBe(false);
  });
});

describe("prioridad 1: palabras clave", () => {
  it.each([
    ["hubo un terremoto y perdí mi casa", "Refugio"],
    ["tengo miedo de que haya otra réplica", "Miedo"],
  ])("«%s» → %s", (mensaje, esperado) => {
    expect(buscarPorPalabrasClave(mensaje, temas)?.tema).toBe(esperado);
  });

  it("devuelve null si no hay ninguna palabra clave", () => {
    expect(buscarPorPalabrasClave("xyz qwerty", temas)).toBeNull();
  });
});

describe("prioridad 2: la IA solo puede elegir un tema real", () => {
  it("acepta el nombre exacto de un tema", () => {
    expect(interpretarRespuestaIA("Miedo", temas)?.tema).toBe("Miedo");
  });

  it.each(["NINGUNO", "", "Te recomiendo leer Juan 3:16", "Tema inventado por la IA"])(
    "descarta la respuesta «%s»",
    (respuesta) => {
      expect(interpretarRespuestaIA(respuesta, temas)).toBeNull();
    },
  );

  it("no consulta la IA si las palabras clave ya encontraron el tema", async () => {
    const preguntar = vi.fn(async () => "Miedo");
    const r = await generarRespuesta("hubo un terremoto", { preguntar });
    expect(r.tema).toBe("Refugio");
    expect(preguntar).not.toHaveBeenCalled();
  });

  it("si la IA falla, responde con el respaldo genérico sin romperse", async () => {
    const preguntar = vi.fn(async () => {
      throw new Error("sin conexión");
    });
    const r = await generarRespuesta("xyz qwerty", { preguntar });
    expect(baseVersiculos.fallback.map((f) => f.ref)).toContain(r.referencia);
  });
});

describe("respuesta completa", () => {
  it("todo el texto devuelto sale de la base curada", async () => {
    const r = await generarRespuesta("tengo mucho miedo", sinIA);
    const tema = temas.find((t) => t.tema === r.tema);
    const opcion = tema?.opciones.find((o) => o.ref === r.referencia);
    expect(opcion).toBeDefined();
    expect(r.texto).toBe(opcion?.texto);
    expect(r.edicion).toBe(opcion?.edicion);
    expect(r.reflexion).toBe(opcion?.reflexion);
    expect(r.oracion).toBe(opcion?.oracion);
    expect(baseVersiculos.aperturas).toContain(r.apertura);
    expect(baseVersiculos.cierres).toContain(r.cierre);
  });
});

describe("validación del mensaje", () => {
  it("rechaza mensajes vacíos o solo espacios", () => {
    expect(mensajeSchema.safeParse("   ").success).toBe(false);
    expect(mensajeSchema.safeParse(undefined).success).toBe(false);
  });

  it(`rechaza mensajes de más de ${MENSAJE_MAX_LARGO} caracteres`, () => {
    expect(mensajeSchema.safeParse("a".repeat(MENSAJE_MAX_LARGO + 1)).success).toBe(false);
    expect(mensajeSchema.safeParse("a".repeat(MENSAJE_MAX_LARGO)).success).toBe(true);
  });
});
