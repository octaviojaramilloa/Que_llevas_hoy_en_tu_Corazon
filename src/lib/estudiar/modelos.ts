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

/** Cómo se agrupan los libros en la pantalla de inicio, en orden. */
export const GRUPOS: readonly { grupo: GrupoLibro; titulo: string }[] = [
  { grupo: "pentateuco", titulo: "Antiguo Testamento · Pentateuco" },
  { grupo: "historicos", titulo: "Antiguo Testamento · Libros históricos" },
  { grupo: "sapienciales", titulo: "Antiguo Testamento · Libros de sabiduría" },
  { grupo: "profeticos", titulo: "Antiguo Testamento · Libros proféticos" },
  { grupo: "evangelios", titulo: "Nuevo Testamento · Evangelios" },
  { grupo: "hechos", titulo: "Nuevo Testamento · Hechos de los Apóstoles" },
  { grupo: "cartas", titulo: "Nuevo Testamento · Cartas" },
  { grupo: "apocalipsis", titulo: "Nuevo Testamento · Apocalipsis" },
];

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
