/**
 * Deja una sola vez cada pareja de pasajes. Dos libros pueden traer la misma conexión al revés
 * ("A con B" en uno y "B con A" en el otro): en la vista "Por tema" se queda la que va primero.
 */
export function sinParejasRepetidas<T extends { desde: string; hasta: string }>(
  conexiones: readonly T[],
): T[] {
  const vistas = new Set<string>();
  return conexiones.filter(({ desde, hasta }) => {
    const pareja = [desde, hasta].sort().join(" ↔ ");
    if (vistas.has(pareja)) return false;
    vistas.add(pareja);
    return true;
  });
}
