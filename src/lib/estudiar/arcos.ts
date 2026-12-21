import type { Conexion } from "./modelos";

/**
 * Cálculos del gráfico de arcos (sin React, para poder probarlos).
 * A la izquierda van los pasajes del libro y a la derecha los de otros libros. Cada conexión es
 * un medio círculo que une los dos puntos. Los destinos van en orden inverso a los orígenes para
 * que los arcos queden anidados (uno dentro del otro) y no se crucen.
 */

export const LIENZO = { ancho: 360, base: 160 } as const;
const IZQUIERDA = { desde: 44, hasta: 160 };
const DERECHA = { desde: 200, hasta: 320 };
/** Ancho aproximado de cada letra de una etiqueta, y espacio mínimo entre dos etiquetas. */
const ANCHO_LETRA = 6.3;
const ESPACIO_ETIQUETAS = 4;
const ALTO_FILA = 16;

export interface Punto {
  referencia: string;
  x: number;
  /** Fila de la etiqueta debajo del punto (0 = la primera). */
  fila: number;
}

export interface Arco {
  conexion: Conexion;
  origen: Punto;
  destino: Punto;
  /** Trazo SVG del medio círculo. */
  trazo: string;
}

/** Capítulo y versículo del primer pasaje de una cita como "Sir 24,1-12" o "1 Co 5,7". */
function claveBiblica(referencia: string): [number, number] {
  const resto = referencia.replace(/^\d?\s?\p{L}+\s*/u, "");
  const m = /(\d+)(?:,(\d+))?/.exec(resto);
  return m ? [Number(m[1]), Number(m[2] ?? 0)] : [Number.MAX_SAFE_INTEGER, 0];
}

/** Ordena las conexiones según dónde aparece el pasaje en el libro (orden bíblico). */
export function ordenarPorOrdenBiblico(conexiones: readonly Conexion[]): Conexion[] {
  return [...conexiones].sort((a, b) => {
    const [ca, va] = claveBiblica(a.desde);
    const [cb, vb] = claveBiblica(b.desde);
    return ca - cb || va - vb || a.orden - b.orden;
  });
}

function repartir(cantidad: number, tramo: { desde: number; hasta: number }): number[] {
  if (cantidad === 1) return [(tramo.desde + tramo.hasta) / 2];
  const paso = (tramo.hasta - tramo.desde) / (cantidad - 1);
  return Array.from({ length: cantidad }, (_, i) => tramo.desde + paso * i);
}

function puntos(referencias: string[], tramo: { desde: number; hasta: number }): Punto[] {
  const xs = repartir(referencias.length, tramo);
  return referencias.map((referencia, i) => ({ referencia, x: xs[i], fila: 0 }));
}

/** Pone cada etiqueta en la primera fila donde no tapa a la anterior. Devuelve cuántas filas usó. */
function acomodarEtiquetas(todos: readonly Punto[]): number {
  const finDeFila: number[] = [];
  for (const punto of [...todos].sort((a, b) => a.x - b.x)) {
    const mitad = (punto.referencia.length * ANCHO_LETRA) / 2;
    const libre = finDeFila.findIndex((fin) => fin + ESPACIO_ETIQUETAS <= punto.x - mitad);
    punto.fila = libre === -1 ? finDeFila.length : libre;
    finDeFila[punto.fila] = punto.x + mitad;
  }
  return finDeFila.length;
}

/** Altura de la línea de texto de una fila de etiquetas. */
export function alturaDeFila(fila: number): number {
  return LIENZO.base + 20 + fila * ALTO_FILA;
}

export function calcularArcos(conexiones: readonly Conexion[]): {
  origenes: Punto[];
  arcos: Arco[];
  /** Alto del dibujo: crece si hacen falta más filas de etiquetas. */
  alto: number;
} {
  const ordenadas = ordenarPorOrdenBiblico(conexiones);
  const origenes = puntos([...new Set(ordenadas.map((c) => c.desde))], IZQUIERDA);
  const destinos = puntos(
    ordenadas.map((c) => c.hasta),
    DERECHA,
  ).reverse();
  const arcos = ordenadas.map((conexion, i) => {
    const origen = origenes.find((p) => p.referencia === conexion.desde)!;
    const destino = { ...destinos[i], referencia: conexion.hasta };
    const radio = (destino.x - origen.x) / 2;
    const y = LIENZO.base;
    return {
      conexion,
      origen,
      destino,
      trazo: `M ${origen.x} ${y} A ${radio} ${radio} 0 0 1 ${destino.x} ${y}`,
    };
  });
  const filas = acomodarEtiquetas([...origenes, ...arcos.map((a) => a.destino)]);
  return { origenes, arcos, alto: alturaDeFila(Math.max(filas, 2) - 1) + 30 };
}
