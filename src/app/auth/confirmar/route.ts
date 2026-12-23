import type { EmailOtpType, User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { completarRegistro } from "@/lib/cuenta/registro";
import { obtenerClienteServidor } from "@/lib/supabase/servidor";
import { obtenerClienteSesion } from "@/lib/supabase/sesion";

const TIPOS: readonly EmailOtpType[] = ["email", "magiclink", "signup", "invite", "recovery"];

/**
 * A esta dirección lleva el enlace del correo. Acepta las dos formas en que Supabase puede
 * mandarlo: con un código (`code`, cuando se abre en el mismo navegador donde se pidió) o con
 * `token_hash` (si la plantilla del correo está configurada así; sirve en cualquier navegador).
 * Si todo sale bien, la persona queda con sesión. Si venía de llenar el formulario de registro, en
 * ese momento se crea su perfil.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const codigo = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type") as EmailOtpType | null;

  const db = await obtenerClienteSesion();
  let usuario: User | null = null;
  if (codigo) {
    usuario = (await db.auth.exchangeCodeForSession(codigo)).data.user;
  } else if (tokenHash && tipo && TIPOS.includes(tipo)) {
    usuario = (await db.auth.verifyOtp({ type: tipo, token_hash: tokenHash })).data.user;
  }

  if (!usuario) return NextResponse.redirect(new URL("/cuenta/entrar?error=enlace", origin));

  const servidor = obtenerClienteServidor();
  const recienCreada =
    servidor !== null &&
    (await completarRegistro(servidor, { id: usuario.id, correo: usuario.email ?? "" }));
  return NextResponse.redirect(
    new URL(recienCreada ? "/cuenta/progreso?bienvenida=1" : "/cuenta", origin),
  );
}
