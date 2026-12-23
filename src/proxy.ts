import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cuentasActivas } from "@/lib/cuenta/activas";

/**
 * Renueva la sesión de quien ya entró a su cuenta, antes de mostrar cualquier pantalla. Si la
 * persona no tiene sesión (la gran mayoría), no hace nada: no hay ninguna consulta extra y la
 * app sigue igual de rápida.
 *
 * No protege pantallas por sí solo: cada pantalla y cada acción vuelve a comprobar la sesión.
 */
export async function proxy(request: NextRequest) {
  // Con las cuentas escondidas, sus pantallas responden "No encontramos esta página" (404).
  if (!cuentasActivas()) {
    return /^\/(cuenta|auth)(\/|$)/.test(request.nextUrl.pathname)
      ? NextResponse.rewrite(new URL("/no-disponible", request.url))
      : NextResponse.next();
  }

  const tieneSesion = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));
  const url = process.env.SUPABASE_URL;
  const clavePublica = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!tieneSesion || !url || !clavePublica) return NextResponse.next();

  let respuesta = NextResponse.next({ request });
  const db = createServerClient(url, clavePublica, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(porGuardar, cabeceras) {
        for (const { name, value } of porGuardar) request.cookies.set(name, value);
        respuesta = NextResponse.next({ request });
        for (const { name, value, options } of porGuardar) {
          respuesta.cookies.set(name, value, options);
        }
        for (const [clave, valor] of Object.entries(cabeceras ?? {})) {
          respuesta.headers.set(clave, valor);
        }
      },
    },
  });

  // Verifica la sesión y, si está por vencer, la renueva (escribe las cookies nuevas arriba).
  await db.auth.getClaims();
  return respuesta;
}

export const config = {
  matcher: [
    // Todo menos los archivos estáticos.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt)$).*)",
  ],
};
