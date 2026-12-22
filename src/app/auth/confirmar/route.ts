import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { obtenerClienteSesion } from "@/lib/supabase/sesion";

const TIPOS: readonly EmailOtpType[] = ["email", "magiclink", "signup", "invite", "recovery"];

/**
 * A esta dirección lleva el enlace del correo. Acepta las dos formas en que Supabase puede
 * mandarlo: con un código (`code`, cuando se abre en el mismo navegador donde se pidió) o con
 * `token_hash` (si la plantilla del correo está configurada así; sirve en cualquier navegador).
 * Si todo sale bien, la persona queda con sesión y sigue a su cuenta.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const codigo = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type") as EmailOtpType | null;

  const db = await obtenerClienteSesion();
  let ok = false;
  if (codigo) {
    ok = !(await db.auth.exchangeCodeForSession(codigo)).error;
  } else if (tokenHash && tipo && TIPOS.includes(tipo)) {
    ok = !(await db.auth.verifyOtp({ type: tipo, token_hash: tokenHash })).error;
  }

  return NextResponse.redirect(new URL(ok ? "/cuenta" : "/cuenta/entrar?error=enlace", origin));
}
