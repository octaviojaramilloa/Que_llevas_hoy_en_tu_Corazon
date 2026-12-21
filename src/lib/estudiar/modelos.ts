import { z } from "zod";
import type { Database } from "@/types/database";

// Tipos y reglas del contenido de "Estudiar la Biblia". Un solo lugar para cada cosa: las pantallas
// importan de aquí los nombres, colores y etiquetas, y nunca los repiten.

export type EstadoContenido = Database["public"]["Enums"]["estado_contenido"];
export type TipoConexion = Database["public"]["Enums"]["tipo_conexion"];

/** Bloques de texto de las cajas de la ficha. Sin HTML: solo texto con **negrita**. */
export const bloqueSchema = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("p"), texto: z.string().min(1) }),
  z.object({ tipo: z.literal("nota"), texto: z.string().min(1) }),
  z.object({ tipo: z.literal("etiquetas"), etiquetas: z.array(z.string().min(1)).min(1) }),
]);
export const bloquesSchema = z.array(bloqueSchema).min(1);
export type Bloque = z.infer<typeof bloqueSchema>;

export type GrupoLibro =
  | "pentateuco"
  | "historicos"
  | "sapienciales"
  | "profeticos"
  | "evangelios"
  | "hechos"
  | "cartas"
  | "apocalipsis";

/**
 * Cómo se agrupan los libros en la pantalla de inicio, en orden, con una explicación corta de cada
 * grupo. Las explicaciones las escribió una IA: se muestran como "Borrador IA" hasta que las revise
 * una persona con formación católica (DESCRIPCION_GRUPOS_ESTADO).
 */
export const GRUPOS: readonly { grupo: GrupoLibro; titulo: string; descripcion: string }[] = [
  {
    grupo: "pentateuco",
    titulo: "Antiguo Testamento · Pentateuco",
    descripcion:
      "Los cinco primeros libros de la Biblia. Cuentan la creación del mundo, los comienzos del pueblo de Israel y la alianza que Dios hizo con él, y reúnen la Ley que Dios le dio por medio de Moisés. Pentateuco quiere decir «cinco libros».",
  },
  {
    grupo: "historicos",
    titulo: "Antiguo Testamento · Libros históricos",
    descripcion:
      "Cuentan la historia del pueblo de Israel desde que entró en la Tierra prometida: sus jueces y sus reyes, el destierro en Babilonia, el regreso y la lucha de los Macabeos. Muestran que Dios sigue fiel a su pueblo, aun cuando el pueblo se aparta de Él.",
  },
  {
    grupo: "sapienciales",
    titulo: "Antiguo Testamento · Libros de sabiduría",
    descripcion:
      "Enseñan a vivir bien delante de Dios en lo de todos los días y a hablar con Él. Son poemas, oraciones, refranes y reflexiones sobre el sufrimiento, el amor, la muerte y la felicidad. Aquí están los Salmos, la oración del pueblo de Dios que la Iglesia sigue rezando.",
  },
  {
    grupo: "profeticos",
    titulo: "Antiguo Testamento · Libros proféticos",
    descripcion:
      "Recogen el mensaje de los profetas, personas que Dios llamó para hablar en su nombre. Llamaban al pueblo a volver a Dios, denunciaban la injusticia y anunciaban la esperanza del Mesías. Isaías, Jeremías, Ezequiel y Daniel se llaman profetas mayores por lo largo de sus libros; los otros doce, menores.",
  },
  {
    grupo: "evangelios",
    titulo: "Nuevo Testamento · Evangelios",
    descripcion:
      "Mateo, Marcos, Lucas y Juan cuentan la vida, las palabras, la muerte y la resurrección de Jesús. Evangelio quiere decir «buena noticia». Son el corazón de toda la Biblia.",
  },
  {
    grupo: "hechos",
    titulo: "Nuevo Testamento · Hechos de los Apóstoles",
    descripcion:
      "San Lucas lo escribió como segunda parte de su Evangelio. Cuenta cómo nació la Iglesia: la venida del Espíritu Santo en Pentecostés y cómo los apóstoles, sobre todo Pedro y Pablo, llevaron el Evangelio a muchos pueblos.",
  },
  {
    grupo: "cartas",
    titulo: "Nuevo Testamento · Cartas",
    descripcion:
      "Cartas que los apóstoles, sobre todo san Pablo, escribieron a las primeras comunidades cristianas y a algunas personas. Explican la fe, animan en las dificultades y enseñan a vivir como cristianos.",
  },
  {
    grupo: "apocalipsis",
    titulo: "Nuevo Testamento · Apocalipsis",
    descripcion:
      "El último libro de la Biblia. Con imágenes y símbolos anima a los cristianos que sufrían persecución: Cristo ya venció al mal, y al final Dios hará nuevas todas las cosas. Apocalipsis quiere decir «revelación», no catástrofe.",
  },
];

/** Las explicaciones de los grupos todavía no las revisa una persona. */
export const DESCRIPCION_GRUPOS_ESTADO: EstadoContenido = "borrador_ia";

export const RELACIONES: Record<TipoConexion, { nombre: string; color: string }> = {
  dice_lo_mismo: { nombre: "Dice lo mismo", color: "var(--color-rel-dice-lo-mismo)" },
  lo_completa: { nombre: "Lo completa", color: "var(--color-rel-lo-completa)" },
  lo_cumple: { nombre: "Lo cumple", color: "var(--color-rel-lo-cumple)" },
  lo_contrasta: { nombre: "Lo contrasta", color: "var(--color-rel-lo-contrasta)" },
};

/**
 * Etiqueta visible del estado. Regla 4 del documento: todo lo que no esté aprobado se muestra
 * como "Borrador IA" o "En revisión"; nunca como aprobado.
 */
export function etiquetaEstado(estado: EstadoContenido): string | null {
  if (estado === "aprobado") return null;
  return estado === "en_revision" ? "En revisión" : "Borrador IA · Por revisar";
}

/** El estado más "atrasado" de una lista: si una sola parte es borrador, todo cuenta como borrador. */
export function estadoDeConjunto(estados: readonly EstadoContenido[]): EstadoContenido {
  if (estados.includes("borrador_ia")) return "borrador_ia";
  if (estados.includes("en_revision")) return "en_revision";
  return "aprobado";
}

export interface LibroCatalogo {
  id: number;
  slug: string;
  nombre: string;
  abreviatura: string;
  testamento: "AT" | "NT";
  grupo: GrupoLibro;
  esDeuterocanonico: boolean;
  capitulos: number;
  subtitulo: string | null;
  notaNumeracion: string | null;
  tieneContenido: boolean;
}

export interface CajaFicha {
  orden: number;
  titulo: string;
  bloques: Bloque[];
  estado: EstadoContenido;
}

export interface Conexion {
  orden: number;
  desde: string;
  hasta: string;
  tipo: TipoConexion;
  nota: string;
  esLecturaDeTradicion: boolean;
  estado: EstadoContenido;
}

/** Una conexión vista desde un tema: trae el libro al que pertenece. */
export interface ConexionDeTema extends Conexion {
  libro: { id: number; slug: string; nombre: string };
}

export interface Tema {
  slug: string;
  nombre: string;
  estado: EstadoContenido;
  /** En orden bíblico: primero el libro (orden canónico), luego el orden dentro del libro. */
  conexiones: ConexionDeTema[];
}

export interface Leccion {
  orden: number;
  titulo: string;
  referencias: string[];
  idea: string;
  pregunta: string;
  oracion: string;
  estado: EstadoContenido;
}

export interface PreguntaQuiz {
  orden: number;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  estado: EstadoContenido;
}

export interface LibroCompleto {
  libro: LibroCatalogo;
  ficha: CajaFicha[];
  preguntasGrupo: { texto: string; estado: EstadoContenido }[];
  breve: {
    tipo: string;
    epoca: string;
    participantes: string;
    ensenanzas: string[];
    estado: EstadoContenido;
  } | null;
  conexiones: Conexion[];
  camino: Leccion[];
  quiz: PreguntaQuiz[];
}
