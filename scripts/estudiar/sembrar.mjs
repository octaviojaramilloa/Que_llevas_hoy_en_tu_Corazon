// Siembra (carga) el contenido de "Estudiar la Biblia" desde data/estudiar/ a Supabase.
// Uso: npm run sembrar            (usa SUPABASE_URL y SUPABASE_SECRET_KEY del archivo .env)
//      npm run sembrar -- marcos  (solo ese libro; los demás quedan como están)
//
// Se puede correr las veces que haga falta: deja la base igual a los archivos. Para no borrar el
// trabajo del revisor, se niega a tocar un libro que ya tenga contenido revisado o aprobado
// (estado distinto de borrador_ia), salvo que se agregue --forzar.
import { readdirSync, readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const TABLAS_DE_LIBRO = [
  "ficha_cajas",
  "libro_breve",
  "preguntas_grupo",
  "conexiones",
  "lecciones",
  "quiz_preguntas",
];
const forzar = process.argv.includes("--forzar");
const soloLibro = process.argv.slice(2).find((a) => !a.startsWith("--"));

const url = process.env.SUPABASE_URL;
const clave = process.env.SUPABASE_SECRET_KEY;
if (!url || !clave) {
  console.error("Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en .env");
  process.exit(1);
}
const db = createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });

const leer = (ruta) => JSON.parse(readFileSync(ruta, "utf8"));

async function ok(promesa, que) {
  const { data, error } = await promesa;
  if (error) throw new Error(`${que}: ${error.message}`);
  return data;
}

async function sembrarCatalogo(libros, contenidos) {
  if (libros.length !== 73)
    throw new Error(`El catálogo debe tener 73 libros y tiene ${libros.length}`);
  const subtitulos = Object.fromEntries(contenidos.map((c) => [c.slug, c.subtitulo]));
  const filas = libros.map((l) => ({
    ...l,
    nota_numeracion: l.nota_numeracion ?? null,
    subtitulo: subtitulos[l.slug] ?? null,
  }));
  await ok(db.from("libros").upsert(filas, { onConflict: "id" }), "Catálogo de libros");
  console.log(`Catálogo: ${filas.length} libros`);
}

async function revisarQueNoHayaRevisado(libroId, slug) {
  for (const tabla of TABLAS_DE_LIBRO) {
    const filas = await ok(
      db.from(tabla).select("estado").eq("libro_id", libroId).neq("estado", "borrador_ia").limit(1),
      `Revisar ${tabla}`,
    );
    if (filas.length && !forzar) {
      throw new Error(
        `${slug} ya tiene contenido revisado en ${tabla}. Usa --forzar si de verdad quieres reemplazarlo.`,
      );
    }
  }
}

async function sembrarLibro(c, libroId, temaIds) {
  await revisarQueNoHayaRevisado(libroId, c.slug);
  for (const tabla of TABLAS_DE_LIBRO) {
    await ok(db.from(tabla).delete().eq("libro_id", libroId), `Limpiar ${tabla}`);
  }
  const conLibro = (filas) => filas.map((f) => ({ libro_id: libroId, ...f }));

  await ok(db.from("ficha_cajas").insert(conLibro(c.ficha)), "Ficha");
  await ok(db.from("libro_breve").insert({ libro_id: libroId, ...c.breve }), "Libro en breve");
  await ok(
    db
      .from("preguntas_grupo")
      .insert(conLibro(c.preguntas_grupo.map((texto, i) => ({ orden: i + 1, texto })))),
    "Preguntas para el grupo",
  );
  const conexiones = await ok(
    db
      .from("conexiones")
      .insert(
        conLibro(
          c.conexiones.map((x) => ({
            orden: x.orden,
            desde_ref: x.desde,
            hasta_ref: x.hasta,
            tipo: x.tipo,
            nota: x.nota,
            es_lectura_de_tradicion: x.es_lectura_de_tradicion,
          })),
        ),
      )
      .select("id, orden"),
    "Conexiones",
  );
  const enlaces = c.conexiones
    .filter((x) => x.tema)
    .map((x) => ({
      tema_id: temaIds[x.tema],
      conexion_id: conexiones.find((f) => f.orden === x.orden).id,
    }));
  if (enlaces.length)
    await ok(db.from("tema_conexiones").insert(enlaces), "Temas de las conexiones");
  await ok(db.from("lecciones").insert(conLibro(c.camino)), "Camino");
  await ok(db.from("quiz_preguntas").insert(conLibro(c.quiz)), "Quiz");
  console.log(
    `${c.slug}: ${c.ficha.length} cajas, ${c.conexiones.length} conexiones, ${c.camino.length} pasos, ${c.quiz.length} preguntas`,
  );
}

async function principal() {
  const libros = leer("data/estudiar/libros.json");
  const temas = leer("data/estudiar/temas.json");
  const contenidos = readdirSync("data/estudiar/libros")
    .filter((f) => f.endsWith(".json"))
    .map((f) => leer(`data/estudiar/libros/${f}`));

  const elegidos = contenidos.filter((c) => !soloLibro || c.slug === soloLibro);
  if (!elegidos.length) throw new Error(`No hay contenido para ${soloLibro}`);

  await sembrarCatalogo(libros, contenidos);
  const filasTemas = await ok(
    db.from("temas").upsert(temas, { onConflict: "slug" }).select("id, slug"),
    "Temas",
  );
  const temaIds = Object.fromEntries(filasTemas.map((t) => [t.slug, t.id]));

  const idPorSlug = Object.fromEntries(libros.map((l) => [l.slug, l.id]));
  for (const c of elegidos) {
    if (!idPorSlug[c.slug]) throw new Error(`El libro ${c.slug} no está en el catálogo`);
    await sembrarLibro(c, idPorSlug[c.slug], temaIds);
  }
  console.log(`Listo: ${elegidos.length} libros con contenido, todo como borrador de IA.`);
}

principal().catch((e) => {
  console.error(`No se pudo sembrar: ${e.message}`);
  process.exit(1);
});
