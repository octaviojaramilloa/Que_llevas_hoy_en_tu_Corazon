/**
 * IP de quien hace la petición. Vercel (y Render) ponen la IP real del visitante al comienzo de
 * la cabecera x-forwarded-for. Si no hay ninguna (desarrollo local), se usa un valor fijo.
 */
export function obtenerIp(cabeceras: Headers): string {
  const reenviada = cabeceras.get("x-forwarded-for")?.split(",")[0]?.trim();
  return reenviada || cabeceras.get("x-real-ip")?.trim() || "local";
}
