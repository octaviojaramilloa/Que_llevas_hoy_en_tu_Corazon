// Arma data/estudiar/biblia/<libro>.json desde la copia fiel del libro impreso
// (data/fuentes/torres-amat-1882-<libro>.tsv). Uso: node scripts/biblia/armar.mjs marcos
import { readFileSync, writeFileSync } from "node:fs";
import { actualizar, comprobar } from "./ortografia.mjs";

const slug = process.argv[2];
if (!/^[a-z0-9-]+$/.test(slug ?? "")) throw new Error("Falta el libro, por ejemplo: marcos");

const { notas, revisadas } = JSON.parse(readFileSync(`scripts/biblia/${slug}.json`, "utf8"));
const filas = readFileSync(`data/fuentes/torres-amat-1882-${slug}.tsv`, "utf8")
  .trimEnd()
  .split("\n")
  .slice(1)
  .map((l) => l.split("\t"));

const capitulos = [];
const usadas = new Set();
for (const [cita, , antiguo] of filas) {
  const ref = cita.split(" ").at(-1);
  const [c, n] = ref.split(",").map(Number);
  const texto = actualizar(antiguo, revisadas[ref]);
  comprobar(antiguo, texto);
  usadas.add(ref);
  if (n === 1) capitulos.push({ n: c, ...(notas[c] ? { nota: notas[c] } : {}), versiculos: [] });
  const cap = capitulos.at(-1);
  if (cap.n !== c || cap.versiculos.length !== n - 1) throw new Error(`Salto en ${cita}`);
  cap.versiculos.push({ n, texto });
}
for (const ref of Object.keys(revisadas)) if (!usadas.has(ref)) throw new Error(`Sobra ${ref}`);

const salida = { slug, edicion: "Torres Amat (1882), ortografía actualizada", capitulos };
writeFileSync(`data/estudiar/biblia/${slug}.json`, `${JSON.stringify(salida, null, 2)}\n`);
console.log(`${slug}: ${capitulos.length} capítulos, ${filas.length} versículos`);
