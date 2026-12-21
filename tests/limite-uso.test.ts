import { describe, expect, it } from "vitest";
import { obtenerIp } from "@/lib/ip";
import { cifrarIp, consumirEnMemoria, LIMITE_MENSAJES_POR_DIA } from "@/lib/limite-uso";

describe("límite de mensajes por día", () => {
  it("permite 5 mensajes y bloquea el sexto", () => {
    const clave = "prueba-limite-1";
    const resultados = Array.from({ length: LIMITE_MENSAJES_POR_DIA + 1 }, () =>
      consumirEnMemoria(clave, 1_000),
    );
    expect(resultados).toEqual([true, true, true, true, true, false]);
  });

  it("vuelve a permitir después de 24 horas", () => {
    const clave = "prueba-limite-2";
    for (let i = 0; i < LIMITE_MENSAJES_POR_DIA; i++) consumirEnMemoria(clave, 0);
    expect(consumirEnMemoria(clave, 1)).toBe(false);
    expect(consumirEnMemoria(clave, 24 * 60 * 60 * 1000 + 1)).toBe(true);
  });
});

describe("privacidad de la IP", () => {
  it("nunca guarda la IP real: la convierte en una clave cifrada estable", () => {
    const clave = cifrarIp("181.50.10.20", "secreto");
    expect(clave).not.toContain("181");
    expect(clave).toHaveLength(64);
    expect(cifrarIp("181.50.10.20", "secreto")).toBe(clave);
    expect(cifrarIp("181.50.10.20", "otro-secreto")).not.toBe(clave);
  });

  it("toma la IP del visitante (la primera de x-forwarded-for)", () => {
    const cabeceras = new Headers({ "x-forwarded-for": "181.50.10.20, 10.0.0.1" });
    expect(obtenerIp(cabeceras)).toBe("181.50.10.20");
    expect(obtenerIp(new Headers())).toBe("local");
  });
});
