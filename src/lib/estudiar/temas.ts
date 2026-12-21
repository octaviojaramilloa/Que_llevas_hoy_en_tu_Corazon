import type { Database } from "@/types/database";
import { ordenarPorOrdenBiblico } from "./arcos";
import type { Conexion, EstadoContenido } from "./modelos";

// Cómo se arma la vista "Por tema" (sin base de datos, para poder probarlo).

type Fila<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];

export interface ConexionDeTema extends Conexion {
  id: number;
  /** El libro en cuyo mapa está la conexión. */
  libro: { slug: string; nombre: string };
}

export interface TemaConConexiones {
  slug: string;
  nombre: string;
  estado: EstadoContenido;
  conexiones: ConexionDeTema[];
}

/** La misma clave para "A con B" y "B con A". */
function clavePareja(c: { desde: string; hasta: string }): string {
  return [c.desde, c.hasta].sort().join(" ↔ ");
}

/**
 * Junta cada tema con sus conexiones, en el orden de los libros de la Biblia y, dentro de cada
 * libro, por capítulo. Dos libros pueden traer la misma pareja de pasajes al revés: en el tema se
 * muestra una sola vez (la del libro que va primero). No muestra temas sin conexiones.
 */
export function armarTemas(
  temas: readonly Fila<"temas">[],
  enlaces: readonly Fila<"tema_conexiones">[],
  conexiones: readonly Fila<"conexiones">[],
  libros: readonly Pick<Fila<"libros">, "id" | "slug" | "nombre">[],
): TemaConConexiones[] {
  const librosEnOrden = [...libros].sort((a, b) => a.id - b.id);

  return temas
    .map((tema) => {
      const ids = new Set(enlaces.filter((e) => e.tema_id === tema.id).map((e) => e.conexion_id));
      const vistas = new Set<string>();
      const delTema = librosEnOrden
        .flatMap((libro) => {
          const filas = conexiones.filter((c) => c.libro_id === libro.id && ids.has(c.id));
          return ordenarPorOrdenBiblico(
            filas.map((c) => ({
              id: c.id,
              libro: { slug: libro.slug, nombre: libro.nombre },
              orden: c.orden,
              desde: c.desde_ref,
              hasta: c.hasta_ref,
              tipo: c.tipo,
              nota: c.nota,
              esLecturaDeTradicion: c.es_lectura_de_tradicion,
              estado: c.estado,
            })),
          );
        })
        .filter((c) => {
          const clave = clavePareja(c);
          if (vistas.has(clave)) return false;
          vistas.add(clave);
          return true;
        });
      return { slug: tema.slug, nombre: tema.nombre, estado: tema.estado, conexiones: delTema };
    })
    .filter((t) => t.conexiones.length > 0);
}

/** Los libros de los que salen las conexiones de un tema, sin repetir y en orden bíblico. */
export function librosDelTema(tema: TemaConConexiones): string[] {
  return [...new Set(tema.conexiones.map((c) => c.libro.nombre))];
}

/** "1 conexión" o "3 conexiones". */
export function contarConexiones(cantidad: number): string {
  return `${cantidad} ${cantidad === 1 ? "conexión" : "conexiones"}`;
}
