// "Tu camino": historial guardado solo en el navegador de la persona (no sale de su equipo).
// Misma clave y formato que la versión anterior de la app.

export interface EntradaDiario {
  fecha: string;
  snippet: string;
  ref: string;
  tema: string;
}

const CLAVE = "diario_palabra";
const MAXIMO_ENTRADAS = 30;
const LARGO_FRAGMENTO = 90;
const EVENTO = "diario-actualizado";
const VACIO: readonly EntradaDiario[] = [];

let ultimoTexto: string | null = null;
let ultimoValor: readonly EntradaDiario[] = VACIO;

function esEntrada(x: unknown): x is EntradaDiario {
  if (typeof x !== "object" || x === null) return false;
  const e = x as Record<string, unknown>;
  return [e.fecha, e.snippet, e.ref, e.tema].every((v) => typeof v === "string");
}

function leerTexto(): string | null {
  try {
    return window.localStorage.getItem(CLAVE);
  } catch {
    return null; // Navegador en modo privado o con el almacenamiento bloqueado.
  }
}

/** Lee el historial. Devuelve siempre la misma lista si no cambió (necesario para React). */
export function leerDiario(): readonly EntradaDiario[] {
  const texto = leerTexto();
  if (texto === ultimoTexto) return ultimoValor;
  ultimoTexto = texto;
  try {
    const datos: unknown = texto ? JSON.parse(texto) : [];
    ultimoValor = Array.isArray(datos) ? datos.filter(esEntrada) : VACIO;
  } catch {
    ultimoValor = VACIO;
  }
  return ultimoValor;
}

export function leerDiarioServidor(): readonly EntradaDiario[] {
  return VACIO;
}

export function guardarEnDiario(mensaje: string, ref: string, tema: string): void {
  const snippet =
    mensaje.length > LARGO_FRAGMENTO ? `${mensaje.slice(0, LARGO_FRAGMENTO)}...` : mensaje;
  const fecha = new Date().toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const nuevo = [{ fecha, snippet, ref, tema }, ...leerDiario()].slice(0, MAXIMO_ENTRADAS);
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(nuevo));
  } catch {
    return; // Sin almacenamiento disponible: la respuesta igual se muestra, solo no se guarda.
  }
  window.dispatchEvent(new Event(EVENTO));
}

/** Avisa a la pantalla cuando el historial cambia (en esta pestaña o en otra del navegador). */
export function suscribirDiario(alCambiar: () => void): () => void {
  window.addEventListener(EVENTO, alCambiar);
  window.addEventListener("storage", alCambiar);
  return () => {
    window.removeEventListener(EVENTO, alCambiar);
    window.removeEventListener("storage", alCambiar);
  };
}
