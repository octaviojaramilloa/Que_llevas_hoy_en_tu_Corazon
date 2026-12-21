// Convierte el contenido del prototipo (prototipo.html, escrito por IA) en archivos JSON limpios
// dentro de data/estudiar/. Se usó una vez, el 2026-12-21; se guarda para que quede claro de dónde
// sale el contenido. Uso: node scripts/estudiar/extraer-prototipo.mjs <ruta a prototipo.html>
//
// Reglas que aplica:
//   * Nada de HTML: el texto queda en bloques simples ("p", "nota", "etiquetas"), con **negrita**.
//   * Se quitan las citas textuales de versículos («…»), porque no se sabe de qué edición salen
//     (regla del dueño, CLAUDE.md §1). Quedan solo las direcciones, como "Gn 1,1".
//   * Se conservan las marcas "(por verificar)".
//   * Todo queda como borrador de IA (el estado se pone al sembrar).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const SLUGS = {
  gn: "genesis",
  ex: "exodo",
  lv: "levitico",
  num: "numeros",
  dt: "deuteronomio",
  job: "job",
  sal: "salmos",
  pr: "proverbios",
  qo: "eclesiastes",
  ct: "cantar",
  sab: "sabiduria",
  eclo: "eclesiastico",
};
const TIPOS = ["dice_lo_mismo", "lo_completa", "lo_cumple"];
const TEMAS = [
  { slug: "la-sabiduria", nombre: "La Sabiduría" },
  { slug: "la-limosna", nombre: "La limosna" },
  { slug: "la-mirada-y-el-corazon", nombre: "La mirada y el corazón" },
  { slug: "los-antepasados-fieles", nombre: "Los antepasados fieles" },
];

function leerPrototipo(ruta) {
  const lineas = readFileSync(ruta, "utf8").split("\n");
  const trozo = (a, b) => lineas.slice(a - 1, b).join("\n");
  const ctx = { localStorage: { getItem: () => null, setItem() {} } };
  vm.createContext(ctx);
  vm.runInContext(trozo(48, 163), ctx); // datos y ayudantes del prototipo
  vm.runInContext(trozo(187, 194), ctx); // ficha de Eclesiástico (var F)
  const g = (n) => vm.runInContext(n, ctx);
  const nm = lineas[194].match(
    /<summary><span class='n'>\?<\/span>(.*?)<\/summary><div class='bd'>(.*?)<\/div>/,
  );
  const charla = lineas[196].match(/<div class='card'><p>(.*?)<\/p><\/div>/)[1];
  return { g, ecloNm: [nm[1], nm[2]], ecloCharla: charla };
}

const limpiar = (s) =>
  s
    .replace(/<b[^>]*>(.*?)<\/b>/g, "**$1**")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Convierte el HTML limitado del prototipo en bloques. */
function aBloques(html) {
  const bloques = [];
  const sinCitas = html
    .replace(/«[^»]*»(<br>\s*)*/g, "") // citas textuales de edición desconocida
    .replace(/<i>Texto provisional[^<]*<\/i>/g, "");
  for (const m of sinCitas.matchAll(/<(p|div)([^>]*)>([\s\S]*?)<\/\1>/g)) {
    const [, etiqueta, attrs, interior] = m;
    const refs = [...interior.matchAll(/<span class='ref'>(.*?)<\/span>/g)].map((r) =>
      limpiar(r[1]),
    );
    const resto = limpiar(interior.replace(/<span class='ref'>.*?<\/span>/g, ""));
    if (refs.length) bloques.push({ tipo: "etiquetas", etiquetas: refs });
    if (etiqueta === "div" && !resto) continue;
    for (const parte of interior
      .replace(/<span class='ref'>.*?<\/span>/g, "")
      .split(/<br>\s*<br>/)) {
      const texto = limpiar(parte);
      if (texto) bloques.push({ tipo: /class='s'/.test(attrs) ? "nota" : "p", texto });
    }
  }
  return bloques;
}

function ficha(f, nm) {
  const cajas = f.map(([titulo, html], i) => ({ orden: i + 1, titulo, contenido: aBloques(html) }));
  const clave = cajas[5];
  if (!clave.contenido.some((b) => b.tipo !== "etiquetas")) {
    clave.contenido.push({ tipo: "nota", texto: "Léelo en tu Biblia." });
  }
  return nm ? [{ orden: 0, titulo: nm[0], contenido: aBloques(nm[1]) }, ...cajas] : cajas;
}

function conexion(c, i) {
  const tradicion = c.tipo === 2 || /Tradición/.test(c.t);
  return {
    orden: i + 1,
    desde: c.from,
    hasta: c.to,
    tipo: TIPOS[c.tipo],
    nota: limpiar(c.t),
    es_lectura_de_tradicion: tradicion,
    ...(c.tema !== undefined ? { tema: TEMAS[c.tema].slug } : {}),
  };
}

const quiz = (q) =>
  q.map((p, i) => ({
    orden: i + 1,
    enunciado: p.q,
    opciones: p.o,
    correcta: p.c,
    explicacion: limpiar(p.e),
  }));

function principal(ruta) {
  const { g, ecloNm, ecloCharla } = leerPrototipo(ruta);
  const B = g("B");
  const BR = g("BR");
  const LS = g("LS");
  mkdirSync("data/estudiar/libros", { recursive: true });

  for (const [id, b] of Object.entries(B)) {
    const r = BR[id];
    const libro = {
      slug: SLUGS[id],
      subtitulo: b.sub,
      ficha: ficha(b.f, b.nm),
      preguntas_grupo: [b.talk],
      breve: { tipo: r.t, epoca: r.ep, participantes: r.q, ensenanzas: r.e },
      conexiones: b.c.map(conexion),
      camino: LS[id].map(([titulo, ref, idea, pregunta, oracion], i) => ({
        orden: i + 1,
        titulo,
        referencias: [ref],
        idea,
        pregunta,
        oracion,
      })),
      quiz: quiz(b.q),
    };
    escribir(libro);
  }

  // Eclesiástico tiene su propia pantalla en el prototipo.
  const F = g("F");
  const temasEclo = [...F[2][1].matchAll(/<span class='ref'>(.*?)<\/span>/g)].map((m) => m[1]);
  escribir({
    slug: "eclesiastico",
    subtitulo: "Libro sapiencial · 51 capítulos · también llamado Sirácida",
    ficha: ficha(F, ecloNm),
    preguntas_grupo: [ecloCharla],
    breve: {
      tipo: "Antiguo Testamento · libro sapiencial (de sabiduría) · deuterocanónico",
      // Del prototipo (línea de épocas y quiz), sin el "aquí" que apuntaba a la línea de tiempo.
      epoca:
        "Hacia 180 a.C., en la época del helenismo, cuando la cultura griega presionaba al pueblo judío. Ben Sirá defiende la sabiduría de Israel.",
      participantes:
        "Jesús ben Sirá, sabio y escriba de Jerusalén, que enseña; y su nieto, que lo tradujo al griego en Egipto.",
      ensenanzas: temasEclo,
    },
    conexiones: g("cons").map(conexion),
    camino: g("lec").map((l, i) => ({
      orden: i + 1,
      titulo: l.t,
      referencias: l.r,
      idea: l.i,
      pregunta: l.q,
      oracion: l.o,
    })),
    quiz: quiz(g("Q")),
  });

  writeFileSync("data/estudiar/temas.json", JSON.stringify(TEMAS, null, 2) + "\n");
}

function escribir(libro) {
  const json = JSON.stringify(libro, null, 2);
  if (/<[a-z/]/i.test(json) || /[«»]/.test(json)) {
    throw new Error(`Quedó HTML o una cita textual en ${libro.slug}`);
  }
  writeFileSync(`data/estudiar/libros/${libro.slug}.json`, json + "\n");
  console.log(
    `${libro.slug}: ${libro.ficha.length} cajas, ${libro.conexiones.length} conexiones,`,
    `${libro.camino.length} pasos, ${libro.quiz.length} preguntas`,
  );
}

principal(process.argv[2]);
