// Prueba de privacidad de las cuentas (Fase 3), contra la base real de Supabase.
// Uso: npm run probar:privacidad (la corre también npm run chequeo). Crea dos cuentas de prueba
// con correos inventados (@ejemplo.com), comprueba que ninguna ve ni cambia lo de la otra, y las borra.
// Dos cuentas de prueba: A intenta leer y cambiar lo de B. Todo debe fallar. Al final se borran.
import { createClient } from "@supabase/supabase-js";
const URL_ = process.env.SUPABASE_URL,
  PUB = process.env.SUPABASE_PUBLISHABLE_KEY;
const admin = createClient(URL_, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});
const ok = (c, m) => console.log(c ? "✅" : "❌", m);
async function sesion(email) {
  const { data: u } = await admin.auth.admin.createUser({ email, email_confirm: true });
  const { data } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  const c = createClient(URL_, PUB, { auth: { persistSession: false } });
  const { error } = await c.auth.verifyOtp({
    type: "magiclink",
    token_hash: data.properties.hashed_token,
  });
  if (error) throw error;
  return { c, id: u.user.id };
}
const A = await sesion("prueba-rls-a@ejemplo.com");
const B = await sesion("prueba-rls-b@ejemplo.com");
const anon = createClient(URL_, PUB, { auth: { persistSession: false } });
try {
  // Sin perfil, no se puede guardar progreso
  const p0 = await A.c
    .from("progreso_lecciones")
    .insert({ usuario_id: A.id, libro_id: 50, leccion_orden: 1 });
  ok(!!p0.error, "Sin perfil (sin autorización) no se guarda progreso");
  const q0 = await A.c.rpc("guardar_quiz", { p_libro_id: 50, p_puntaje: 3, p_total: 8 });
  ok(!!q0.error, "Sin perfil no se guarda el quiz");
  // Sin la autorización no se crea el perfil
  const sinAut = await A.c.from("perfiles").insert({
    id: A.id,
    nombres: "A",
    apellidos: "A",
    correo: "a@x.co",
    acepta_tratamiento_datos: false,
  });
  ok(!!sinAut.error, "La base rechaza un perfil sin autorización");
  for (const X of [A, B]) {
    const r = await X.c.from("perfiles").insert({
      id: X.id,
      nombres: "N",
      apellidos: "M",
      correo: "x@x.co",
      acepta_tratamiento_datos: true,
      parroquia: "Secreta " + X.id.slice(0, 4),
    });
    if (r.error) throw r.error;
    await X.c
      .from("progreso_lecciones")
      .insert({ usuario_id: X.id, libro_id: 50, leccion_orden: 1 });
  }
  const leer = await A.c.from("perfiles").select("*");
  ok(
    leer.data?.length === 1 && leer.data[0].id === A.id,
    "A solo ve su propio perfil (no el de B)",
  );
  const leerB = await A.c.from("perfiles").select("*").eq("id", B.id);
  ok(leerB.data?.length === 0, "A no puede leer el perfil de B ni pidiéndolo directo");
  const cambiarB = await A.c
    .from("perfiles")
    .update({ nombres: "Hackeado" })
    .eq("id", B.id)
    .select();
  ok((cambiarB.data?.length ?? 0) === 0, "A no puede cambiar el perfil de B");
  const borrarB = await A.c.from("perfiles").delete().eq("id", B.id).select();
  ok((borrarB.data?.length ?? 0) === 0, "A no puede borrar el perfil de B");
  const progB = await A.c
    .from("progreso_lecciones")
    .insert({ usuario_id: B.id, libro_id: 50, leccion_orden: 2 });
  ok(!!progB.error, "A no puede escribir progreso a nombre de B");
  const verProg = await A.c.from("progreso_lecciones").select("*");
  ok(
    verProg.data?.every((f) => f.usuario_id === A.id),
    "A solo ve su propio progreso",
  );
  const fecha = await A.c
    .from("perfiles")
    .update({ fecha_aceptacion: "2000-01-01" })
    .eq("id", A.id);
  ok(!!fecha.error, "Nadie puede cambiar a mano la fecha de su autorización");
  const sinSesion = await anon.from("perfiles").select("*");
  ok(!!sinSesion.error || sinSesion.data?.length === 0, "Sin sesión no se ve ningún perfil");
  for (const [quien, c] of [
    ["Sin sesión", anon],
    ["Con sesión", A.c],
  ]) {
    const leerPend = await c.from("registros_pendientes").select("*");
    const crearPend = await c.from("registros_pendientes").insert({
      correo: "prueba-rls-c@ejemplo.com",
      nombres: "N",
      apellidos: "M",
      acepta_tratamiento_datos: true,
    });
    ok(
      !!leerPend.error && !!crearPend.error,
      `${quien} no se ven ni se escriben los registros sin confirmar`,
    );
  }
  const quizMalo = await A.c.rpc("guardar_quiz", { p_libro_id: 50, p_puntaje: 9, p_total: 8 });
  ok(!!quizMalo.error, "No se puede guardar un puntaje imposible (9 de 8)");
  await A.c.rpc("guardar_quiz", { p_libro_id: 50, p_puntaje: 6, p_total: 8 });
  await A.c.rpc("guardar_quiz", { p_libro_id: 50, p_puntaje: 4, p_total: 8 });
  const q = (await A.c.from("progreso_quiz").select("*").single()).data;
  ok(
    q?.mejor_puntaje === 6 && q?.ultimo_puntaje === 4,
    "El quiz guarda el mejor (6) y el último (4)",
  );
} finally {
  await admin.auth.admin.deleteUser(A.id);
  await admin.auth.admin.deleteUser(B.id);
  const resto = await admin.from("perfiles").select("id").in("id", [A.id, B.id]);
  ok(resto.data?.length === 0, "Al borrar las cuentas se borra todo lo suyo (perfil y progreso)");
}
