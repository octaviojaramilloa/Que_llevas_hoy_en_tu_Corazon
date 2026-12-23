import { afterEach, describe, expect, it, vi } from "vitest";
import { cuentasActivas } from "@/lib/cuenta/activas";
import {
  correoSchema,
  leerFormularioPerfil,
  pasoSchema,
  resultadoQuizSchema,
} from "@/lib/cuenta/validacion";

const formulario = (campos: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(campos)) f.set(k, v);
  return f;
};

describe("correo", () => {
  it("acepta un correo y lo deja en minúsculas y sin espacios", () => {
    expect(correoSchema.parse("  Maria@Gmail.com ")).toBe("maria@gmail.com");
  });
  it("rechaza lo que no es correo, con un mensaje claro", () => {
    const r = correoSchema.safeParse("maria-gmail");
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toMatch(/correo válido/);
  });
});

describe("perfil", () => {
  it("solo nombres y apellidos son obligatorios; lo vacío se guarda como «sin dato»", () => {
    const r = leerFormularioPerfil(formulario({ nombres: " Ana ", apellidos: "Pérez" }));
    expect(r.success).toBe(true);
    expect(r.data).toEqual({
      nombres: "Ana",
      apellidos: "Pérez",
      celular: null,
      ciudad: null,
    });
  });
  it("pide nombres y apellidos", () => {
    const r = leerFormularioPerfil(formulario({ nombres: "  ", apellidos: "" }));
    expect(r.success).toBe(false);
    const mensajes = r.error!.issues.map((i) => i.message).join(" ");
    expect(mensajes).toMatch(/nombres/);
    expect(mensajes).toMatch(/apellidos/);
  });
  it("revisa el celular", () => {
    const ok = leerFormularioPerfil(
      formulario({ nombres: "A", apellidos: "B", celular: "+57 300 123 4567" }),
    );
    expect(ok.success).toBe(true);
    const mal = leerFormularioPerfil(formulario({ nombres: "A", apellidos: "B", celular: "abc" }));
    expect(mal.success).toBe(false);
  });
  it("pone límite de largo a cada dato", () => {
    const r = leerFormularioPerfil(
      formulario({ nombres: "A", apellidos: "B", ciudad: "x".repeat(81) }),
    );
    expect(r.success).toBe(false);
  });
});

describe("progreso", () => {
  it("no deja guardar un puntaje imposible", () => {
    expect(resultadoQuizSchema.safeParse({ libroId: 50, puntaje: 9, total: 8 }).success).toBe(
      false,
    );
    expect(resultadoQuizSchema.safeParse({ libroId: 50, puntaje: 8, total: 8 }).success).toBe(true);
  });
  it("solo acepta libros y pasos que existen", () => {
    expect(pasoSchema.safeParse({ libroId: 74, orden: 1, hecho: true }).success).toBe(false);
    expect(pasoSchema.safeParse({ libroId: 50, orden: 0, hecho: true }).success).toBe(false);
    expect(pasoSchema.safeParse({ libroId: 50, orden: 3, hecho: false }).success).toBe(true);
  });
});

describe("interruptor de las cuentas", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("en la app pública están escondidas mientras no se diga lo contrario", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("CUENTAS_PUBLICAS", "");
    expect(cuentasActivas()).toBe(false);
    vi.stubEnv("CUENTAS_PUBLICAS", "si");
    expect(cuentasActivas()).toBe(true);
  });
  it("en las versiones de prueba siempre están encendidas", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("CUENTAS_PUBLICAS", "");
    expect(cuentasActivas()).toBe(true);
  });
});
