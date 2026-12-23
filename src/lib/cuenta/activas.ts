import "server-only";

/**
 * Interruptor de las cuentas. En la app pública están escondidas hasta que un abogado revise la
 * política de datos; en local y en las versiones de prueba de Vercel siempre están encendidas.
 * Para abrirlas al público: poner CUENTAS_PUBLICAS=si en Vercel (Production) y volver a publicar.
 */
export function cuentasActivas(): boolean {
  return process.env.VERCEL_ENV !== "production" || process.env.CUENTAS_PUBLICAS === "si";
}
