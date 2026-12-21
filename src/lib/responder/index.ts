import { z } from "zod";
import { baseVersiculos, type BaseVersiculos } from "@/lib/contenido/versiculos";
import { clasificarConIA, type PreguntarIA } from "./clasificar-ia";
import { buscarPorPalabrasClave } from "./palabras-clave";

export const MENSAJE_MAX_LARGO = 500;

/** Validación del mensaje que escribe la persona (se usa en el servidor, aunque el formulario ya valide). */
export const mensajeSchema = z
  .string({ error: "El mensaje está vacío." })
  .trim()
  .min(1, { error: "El mensaje está vacío." })
  .max(MENSAJE_MAX_LARGO, {
    error: `El mensaje es muy largo (máximo ${MENSAJE_MAX_LARGO} caracteres).`,
  });

export interface RespuestaPalabra {
  tema: string;
  referencia: string;
  texto: string;
  edicion: string;
  refEdicion?: string;
  apertura: string;
  reflexion: string;
  cierre: string;
  oracion: string;
}

export interface Dependencias {
  /** Cómo preguntarle a la IA; null si no está configurada. */
  preguntar: PreguntarIA | null;
  /** Número al azar entre 0 y 1 (se puede fijar en las pruebas). */
  azar?: () => number;
  base?: BaseVersiculos;
}

function elegir<T>(lista: readonly T[], azar: () => number): T {
  return lista[Math.floor(azar() * lista.length)] as T;
}

/**
 * Orden de prioridad (no cambiar sin razón fuerte, ver CLAUDE.md):
 * 1. palabras clave · 2. IA eligiendo de la lista fija · 3. respaldo genérico.
 * Todo el texto que se devuelve sale de data/versiculos.json; la IA nunca escribe contenido.
 */
export async function generarRespuesta(
  mensaje: string,
  { preguntar, azar = Math.random, base = baseVersiculos }: Dependencias,
): Promise<RespuestaPalabra> {
  const tema =
    buscarPorPalabrasClave(mensaje, base.versiculos) ??
    (await clasificarConIA(mensaje, base.versiculos, preguntar));

  // Cada tema tiene varias opciones; se elige una al azar para no repetir siempre la misma cita.
  const elegida = tema
    ? { tema: tema.tema, ...elegir(tema.opciones, azar) }
    : elegir(base.fallback, azar);

  return {
    tema: elegida.tema,
    referencia: elegida.ref,
    texto: elegida.texto,
    edicion: elegida.edicion,
    ...(elegida.refEdicion ? { refEdicion: elegida.refEdicion } : {}),
    apertura: elegir(base.aperturas, azar),
    reflexion: elegida.reflexion,
    cierre: elegir(base.cierres, azar),
    oracion: elegida.oracion,
  };
}
