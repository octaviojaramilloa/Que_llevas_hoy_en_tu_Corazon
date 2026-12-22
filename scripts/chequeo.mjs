// Chequeo de calidad (sección 9 del documento del proyecto). Uso: npm run chequeo
// Corre todo en orden, muestra un resumen en español y guarda los resultados crudos en informes/.
// Opciones: --sin-lighthouse (más rápido, para revisiones intermedias).

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { setTimeout as esperar } from "node:timers/promises";

const SIN_LIGHTHOUSE = process.argv.includes("--sin-lighthouse");
const PUERTO_LIGHTHOUSE = 3200;
const resultados = [];

mkdirSync("informes", { recursive: true });
if (existsSync(".env")) process.loadEnvFile(".env");
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

function correr(comando) {
  const r = spawnSync(comando, { shell: true, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { ok: r.status === 0, salida: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

function anotar(paso, estado, detalle) {
  resultados.push({ paso, estado, detalle });
  const icono = { ok: "✅", aviso: "⚠️ ", falla: "❌", omitido: "⏭️ " }[estado];
  console.log(`${icono} ${paso}: ${detalle}`);
}

function ultimas(texto, n = 15) {
  return texto.trim().split("\n").slice(-n).join("\n");
}

function pasoComando(paso, comando, okDetalle) {
  const r = correr(comando);
  anotar(paso, r.ok ? "ok" : "falla", r.ok ? okDetalle : ultimas(r.salida));
  return r;
}

// Archivos del proyecto que irían al repositorio (los ignorados, como .env, quedan fuera).
function archivosDelRepo() {
  return correr("git ls-files -co --exclude-standard")
    .salida.split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((f) => existsSync(f));
}

// 6) Secretos escritos en el código.
function buscarSecretos() {
  const patrones = [
    ["clave de Anthropic", /sk-ant-[A-Za-z0-9_-]{20,}/],
    ["clave secreta de Supabase", /sb_secret_[A-Za-z0-9_-]{10,}/],
    ["token JWT (posible service_role)", /eyJhbGciOi[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/],
    ["clave privada", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ];
  const hallazgos = [];
  for (const archivo of archivosDelRepo()) {
    if (/\.(ico|png|jpg|jpeg|gif|webp|woff2?)$/i.test(archivo)) continue;
    const texto = readFileSync(archivo, "utf8");
    for (const [nombre, regex] of patrones) {
      if (regex.test(texto)) hallazgos.push(`${archivo}: ${nombre}`);
    }
  }
  anotar(
    "Secretos en el código",
    hallazgos.length ? "falla" : "ok",
    hallazgos.length
      ? hallazgos.join("; ")
      : "ninguna clave o contraseña escrita en archivos del repositorio",
  );
}

// 7) RLS en todas las tablas de Supabase.
async function revisarSupabase() {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !clave) {
    anotar(
      "Supabase (RLS)",
      "omitido",
      "faltan SUPABASE_URL / SUPABASE_SECRET_KEY en .env; Claude lo revisa con el conector de Supabase",
    );
    return;
  }
  const res = await fetch(`${url}/rest/v1/rpc/chequeo_rls`, {
    method: "POST",
    headers: { apikey: clave, "Content-Type": "application/json" },
    body: "{}",
  });
  if (!res.ok) {
    anotar("Supabase (RLS)", "falla", `no se pudo consultar (${res.status})`);
    return;
  }
  const tablas = await res.json();
  const sinRls = tablas.filter((t) => !t.rls_activo).map((t) => t.tabla);
  const sinPoliticas = tablas.filter((t) => t.politicas === 0).map((t) => t.tabla);
  if (sinRls.length) anotar("Supabase (RLS)", "falla", `tablas SIN RLS: ${sinRls.join(", ")}`);
  else if (sinPoliticas.length)
    anotar(
      "Supabase (RLS)",
      "aviso",
      `RLS activo pero sin política explícita: ${sinPoliticas.join(", ")}`,
    );
  else
    anotar("Supabase (RLS)", "ok", `${tablas.length} tablas, todas con RLS y política explícita`);
}

// 8) Lighthouse sobre la compilación de producción.
async function lighthouse() {
  if (SIN_LIGHTHOUSE) {
    anotar("Lighthouse", "omitido", "se pidió --sin-lighthouse");
    return;
  }
  const servidor = spawn(`npx next start -p ${PUERTO_LIGHTHOUSE}`, {
    shell: true,
    stdio: "ignore",
  });
  const base = `http://localhost:${PUERTO_LIGHTHOUSE}`;
  try {
    for (let i = 0; i < 40; i++) {
      if (
        await fetch(base).then(
          (r) => r.ok,
          () => false,
        )
      )
        break;
      await esperar(500);
    }
    const resumen = [];
    let peor = 100;
    for (const ruta of ["/", "/estudiar", "/estudiar/eclesiastico"]) {
      const salida = `informes/lighthouse${ruta === "/" ? "-inicio" : ruta.replaceAll("/", "-")}.json`;
      // Sin escuchar la salida: en Windows, Chrome deja procesos que la mantienen abierta y el
      // chequeo se quedaba esperando para siempre. El resultado se lee del archivo JSON.
      const r = spawnSync(
        `npx --yes lighthouse@12 ${base}${ruta} --quiet --output=json --output-path=${salida} ` +
          `--only-categories=performance,accessibility,best-practices,seo --form-factor=mobile ` +
          `--chrome-flags="--headless=new --no-sandbox"`,
        { shell: true, stdio: "ignore", timeout: 180_000 },
      );
      if (r.status !== 0 || !existsSync(salida)) {
        anotar(
          "Lighthouse",
          "falla",
          `no se pudo medir ${ruta} (código ${r.status ?? "tiempo agotado"})`,
        );
        return;
      }
      const cats = JSON.parse(readFileSync(salida, "utf8")).categories;
      const p = Object.fromEntries(
        Object.entries(cats).map(([k, v]) => [k, Math.round((v.score ?? 0) * 100)]),
      );
      peor = Math.min(peor, p.performance, p.accessibility, p["best-practices"]);
      resumen.push(
        `${ruta}: rendimiento ${p.performance}, accesibilidad ${p.accessibility}, buenas prácticas ${p["best-practices"]}, SEO ${p.seo}`,
      );
    }
    anotar(
      "Lighthouse (celular)",
      peor >= 90 ? "ok" : "aviso",
      `${resumen.join(" | ")} (meta: 90+)`,
    );
  } finally {
    if (process.platform === "win32")
      spawnSync(`taskkill /pid ${servidor.pid} /T /F`, { shell: true });
    else servidor.kill();
  }
}

// 9) Textos: tildes y eñes dañadas, y huellas de versiones protestantes en el contenido bíblico.
function revisarTextos() {
  const archivos = archivosDelRepo().filter((f) => /^(src|data)\/.*\.(tsx?|json|css)$/.test(f));
  const danados = archivos.filter((f) => /Ã[¡©­³ºñ±]|Â¿|Â¡|\uFFFD/.test(readFileSync(f, "utf8")));
  anotar(
    "Tildes y eñes",
    danados.length ? "falla" : "ok",
    danados.length
      ? `caracteres dañados en: ${danados.join(", ")}`
      : `${archivos.length} archivos revisados, sin caracteres dañados`,
  );

  const base = JSON.parse(readFileSync("data/versiculos.json", "utf8"));
  const todos = [
    ...base.versiculos.flatMap((t) => t.opciones.map((o) => ({ tema: t.tema, ...o }))),
    ...base.fallback,
  ];
  const sinEdicion = todos.filter((o) => !o.edicion?.trim());
  anotar(
    // Regla del dueño (CLAUDE.md §1): cada texto bíblico dice de qué edición católica sale.
    "Contenido: edición de cada texto",
    sinEdicion.length ? "falla" : "ok",
    sinEdicion.length
      ? `${sinEdicion.length} versículos sin edición: ${sinEdicion.map((o) => o.ref).join(", ")}`
      : `los ${todos.length} versículos dicen de qué edición salen`,
  );

  const protestantes = todos.filter((o) => /Jehov[aá]/i.test(o.texto));
  anotar(
    // Regla del dueño (CLAUDE.md §1): ningún texto de Biblias protestantes. Por eso es falla, no aviso.
    "Contenido: versiones protestantes",
    protestantes.length ? "falla" : "ok",
    protestantes.length
      ? `${protestantes.length} versículos usan "Jehová" (típico de Reina-Valera): ${protestantes.map((o) => o.ref).join(", ")}`
      : "ningún versículo con huellas de versiones protestantes",
  );
}

// 10) Privacidad de las cuentas: dos cuentas de prueba no pueden verse ni cambiarse entre sí.
function revisarPrivacidad() {
  if (!process.env.SUPABASE_SECRET_KEY || !process.env.SUPABASE_URL) {
    anotar("Privacidad de las cuentas", "omitido", "faltan las variables de Supabase en .env");
    return;
  }
  const r = correr("node scripts/probar-privacidad.mjs");
  const bien = (r.salida.match(/✅/g) ?? []).length;
  const mal = r.salida.split("\n").filter((l) => l.startsWith("❌"));
  anotar(
    "Privacidad de las cuentas",
    r.ok && mal.length === 0 && bien > 0 ? "ok" : "falla",
    mal.length || !r.ok
      ? `${mal.join(" | ") || ultimas(r.salida, 5)}`
      : `${bien} comprobaciones: nadie ve ni cambia los datos de otra persona`,
  );
}

// 11) Datos del responsable del tratamiento (Ley 1581): obligatorios antes de publicar cuentas.
function revisarResponsable() {
  const definido = !readFileSync("src/lib/cuenta/politica.ts", "utf8").includes("definido: false");
  anotar(
    "Política de datos",
    definido ? "ok" : "aviso",
    definido
      ? "tiene los datos del responsable"
      : "faltan el responsable, el correo de contacto y la revisión de un abogado (src/lib/cuenta/politica.ts)",
  );
}

async function principal() {
  console.log("\nCHEQUEO DE CALIDAD\n");
  pasoComando("Tipos de TypeScript", "npm run typecheck", "sin errores de tipos");
  pasoComando("ESLint", "npm run lint", "cero errores y cero advertencias");
  pasoComando("Formato (Prettier)", "npm run format:check", "todo el código con formato correcto");
  const pruebas = correr("npm test");
  const resumenPruebas = pruebas.salida.match(/Tests\s+(.+)/)?.[1]?.trim() ?? "";
  anotar(
    "Pruebas automáticas",
    pruebas.ok ? "ok" : "falla",
    pruebas.ok ? resumenPruebas : ultimas(pruebas.salida),
  );
  pasoComando("Compilación de producción", "npm run build", "la app compila sin errores");

  const auditoria = correr("npm audit --json");
  try {
    const v = JSON.parse(auditoria.salida).metadata.vulnerabilities;
    const graves = v.high + v.critical;
    anotar(
      "Dependencias (npm audit)",
      graves ? "falla" : v.moderate ? "aviso" : "ok",
      `críticas ${v.critical}, altas ${v.high}, moderadas ${v.moderate}, bajas ${v.low}`,
    );
  } catch {
    anotar("Dependencias (npm audit)", "aviso", "no se pudo leer el resultado de npm audit");
  }

  buscarSecretos();
  await revisarSupabase();
  revisarPrivacidad();
  revisarResponsable();
  await lighthouse();
  revisarTextos();

  mkdirSync("informes", { recursive: true });
  const fecha = new Date().toLocaleDateString("sv-SE"); // AAAA-MM-DD en la hora local
  writeFileSync(`informes/chequeo-${fecha}.json`, JSON.stringify({ fecha, resultados }, null, 2));

  const fallas = resultados.filter((r) => r.estado === "falla").length;
  const avisos = resultados.filter((r) => r.estado === "aviso").length;
  console.log(
    `\nResumen: ${fallas} fallas, ${avisos} avisos. Detalle en informes/chequeo-${fecha}.json\n`,
  );
  process.exitCode = fallas ? 1 : 0;
}

await principal();
