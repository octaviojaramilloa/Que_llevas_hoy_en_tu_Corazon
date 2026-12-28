// Arma data/estudiar/mapas/fondo.json (costas, lagos y ríos del Antiguo Oriente) desde Natural Earth
// 1:10m (dominio público, naturalearthdata.com, versión 5.1.2).
// Uso: node scripts/estudiar/armar-mapa.mjs <carpeta con ne_10m_land/lakes/rivers_lake_centerlines .json>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const carpeta = process.argv[2];
if (!carpeta) throw new Error("Falta la carpeta con los archivos de Natural Earth");
const leer = (n) => JSON.parse(readFileSync(join(carpeta, `${n}.json`), "utf8")).features;

const CAJA = { oeste: 22, este: 56, sur: 22, norte: 46 };
const RIOS = new Set([
  "Tigris",
  "Dicle",
  "Euphrates",
  "Firat",
  "Al Furat",
  "Jordan",
  "Shatt al Arab",
  "Rosetta Branch",
  "Damietta Branch",
  "Nile",
]);
const LAGOS = new Set(["Sea of Galilee", "Dead Sea", "Lake Van", "Lake Urmia"]);

/** Recorta un polígono contra la caja (Sutherland-Hodgman). */
function recortar(puntos) {
  const lados = [
    [0, CAJA.oeste, 1],
    [0, CAJA.este, -1],
    [1, CAJA.sur, 1],
    [1, CAJA.norte, -1],
  ];
  return lados.reduce((entrada, [eje, limite, signo]) => {
    const salida = [];
    const dentro = (p) => (p[eje] - limite) * signo >= 0;
    entrada.forEach((b, i) => {
      const a = entrada[(i + entrada.length - 1) % entrada.length];
      if (dentro(a) !== dentro(b)) {
        const t = (limite - a[eje]) / (b[eje] - a[eje]);
        salida.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
      }
      if (dentro(b)) salida.push(b);
    });
    return salida;
  }, puntos);
}

/** Quita puntos que están a menos de ~1 km del anterior. */
const aligerar = (puntos) =>
  puntos.filter(
    (p, i) =>
      i === 0 ||
      i === puntos.length - 1 ||
      Math.hypot(p[0] - puntos[i - 1][0], p[1] - puntos[i - 1][1]) > 0.012,
  );

// En el dibujo, x = longitud y y = -latitud, encogida por la latitud media (34°).
export const ESCALA_X = Math.cos((34 * Math.PI) / 180);
const trazo = (puntos, cerrar) =>
  "M" +
  aligerar(puntos)
    .map(([lon, lat]) => `${(lon * ESCALA_X).toFixed(3)} ${(-lat).toFixed(3)}`)
    .join("L") +
  (cerrar ? "Z" : "");

const anillos = (f) => {
  const g = f.geometry;
  return g.type === "Polygon" ? g.coordinates : g.coordinates.flat();
};
const poligonos = (features) =>
  features
    .flatMap(anillos)
    .map(recortar)
    .filter((p) => p.length > 2)
    .map((p) => trazo(p, true));

const tierra = poligonos(leer("ne_10m_land"));
const lagos = poligonos(leer("ne_10m_lakes").filter((f) => LAGOS.has(f.properties.name)));
const rios = leer("ne_10m_rivers_lake_centerlines")
  .filter((f) => f.geometry && RIOS.has(f.properties.name))
  .flatMap((f) =>
    f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates,
  )
  .filter((l) =>
    l.some(([x, y]) => x > CAJA.oeste && x < CAJA.este && y > CAJA.sur && y < CAJA.norte),
  )
  .map((l) => trazo(l, false));

writeFileSync(
  "data/estudiar/mapas/fondo.json",
  JSON.stringify({ tierra: tierra.join(""), lagos: lagos.join(""), rios: rios.join("") }),
);
console.log(`tierra ${tierra.length}, lagos ${lagos.length}, ríos ${rios.length}`);
