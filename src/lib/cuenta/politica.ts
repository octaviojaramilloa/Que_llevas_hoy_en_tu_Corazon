// Datos del responsable del tratamiento (Ley 1581 de 2012), dados por el dueño el 2026-12-22.
export const RESPONSABLE = {
  nombre: "Octavio Jaramillo",
  domicilio: "Manizales, Caldas, Colombia",
  contacto: "estudiandolabibliaoja@gmail.com",
} as const;

/**
 * Pasar a true solo cuando un abogado haya revisado la política y el texto de la autorización.
 * Mientras sea false, la política se muestra como borrador y `npm run chequeo` lo avisa.
 */
export const REVISION_LEGAL: boolean = false;

/** Fecha de la versión vigente de la política. */
export const VERSION_POLITICA = "23 de diciembre de 2026 (borrador)";
