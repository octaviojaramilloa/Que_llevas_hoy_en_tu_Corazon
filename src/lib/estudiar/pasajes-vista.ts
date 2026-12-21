// Lo que necesita la pantalla para mostrar un pasaje, sin el archivo de textos ni zod (eso se queda
// en el servidor, en pasajes.ts). El texto llega a la pantalla solo para las citas que se ven.

export interface Pasaje {
  /** La cita con la numeración de esta edición, solo si es distinta (la Vulgata numera distinto). */
  refEdicion?: string;
  versiculos: { n: number; texto: string }[];
}

/** Edición de la que salen todos los textos, para mostrarla debajo. */
export const EDICION_PASAJES = "Torres Amat (1882), ortografía actualizada";

/** Hasta cuántos versículos se muestran abiertos; los más largos van en un desplegable. */
export const VERSICULOS_A_LA_VISTA = 6;
