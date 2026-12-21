const DIACRITICOS = /[\u0300-\u036f]/g;

/** Pasa a minúsculas y quita tildes, para comparar "Ansiedad" con "ansiedad" o "perdí" con "perdi". */
export function normalizar(texto: string): string {
  return texto.toLowerCase().normalize("NFD").replace(DIACRITICOS, "");
}

/**
 * Indica si `palabra` aparece como palabra completa dentro de `texto` (ambos ya normalizados).
 * Así "paz" no coincide dentro de "capaz".
 */
export function contienePalabra(texto: string, palabra: string): boolean {
  const escapada = palabra.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escapada}([^a-z0-9]|$)`).test(texto);
}
