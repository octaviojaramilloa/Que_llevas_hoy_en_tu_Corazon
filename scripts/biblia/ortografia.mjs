// Pasa el texto impreso de la Torres Amat (1882) a la ortografía de hoy, SIN cambiar palabras.
// Solo se cambian tildes, letras de la grafía antigua (Christo → Cristo) y palabras que hoy se
// escriben juntas (al rededor → alrededor). Todo cambio sale de estas listas: lo que no está, queda
// igual. `comprobar` revisa después que cada palabra siga siendo la misma.

const lista = (s) => s.trim().split(/\s+/);

/** Letras antiguas: nombres propios y algunas palabras. */
const GRAFIAS = {
  abiathar: "abiatar",
  alpheo: "alfeo",
  arimathéa: "arimatea",
  bartholomé: "bartolomé",
  bartiméo: "bartimeo",
  bethania: "betania",
  bethsaida: "betsaida",
  capharnaum: "cafarnaúm",
  cesaréa: "cesarea",
  chananéo: "cananeo",
  christo: "cristo",
  christos: "cristos",
  corban: "corbán",
  cyreneo: "cireneo",
  dalmanutha: "dalmanuta",
  espirado: "expirado",
  espiró: "expiró",
  galiléa: "galilea",
  galiléo: "galileo",
  genezareth: "genesaret",
  gethsemaní: "getsemaní",
  gólgotha: "gólgota",
  iduméa: "idumea",
  israél: "israel",
  jerichó: "jericó",
  jerusalem: "jerusalén",
  joseph: "josé",
  judéa: "judea",
  matheo: "mateo",
  moysés: "moisés",
  myrrha: "mirra",
  nazareth: "nazaret",
  phariséos: "fariseos",
  phelipe: "felipe",
  philippo: "filipo",
  sadducéos: "saduceos",
  synagoga: "sinagoga",
  synagogas: "sinagogas",
  syrophenicia: "sirofenicia",
  thadeo: "tadeo",
  thomás: "tomás",
  tiberiades: "tiberíades",
  timéo: "timeo",
  tyro: "tiro",
  zebedéo: "zebedeo",
  ázymos: "ázimos",
};

/** Grupos de personas: hoy van en minúscula. */
const EN_MINUSCULA = new Set(
  lista("fariseos escribas saduceos herodianos judíos gentiles gentil sirofenicia"),
);

/** Tildes que hoy se quitan. */
const SIN_TILDE = lista(`
  á é ó ú fué vió dió crió pié piés tí vé dés fuése véle dínos hácia órden jóven imágen sábiamente
  éste ésta tomáreis añadióles arrendóla besóle diólos echóse encaminóse extendióla hallólos
  interrogóle levantóse llamólos mandóles marchóse preguntóle quedóle respondióle respondióles
  retiróse secóse viólos`);

/** Tildes que hoy se ponen (palabra de hoy; la antigua es la misma sin esa tilde). */
const CON_TILDE = lista(`
  corazón razón sazón sinrazón bordón perdón ladrón varón celemín jordán simón sidón zaguán motín
  ademán ningún algún según también después jesús día días río mío míos mía raíz raíces oído oídos
  oída caído creído leído traído poseído poseída poseídos oír oírla oímos envío envía
  acudía acudían apercibía asistían atrevían bendecía cabían comía comían comprendían convenía
  crecía creían curaría debía debían decía decían despedía discurrían esparcían expelía había
  habían hacía herían instruía oía oían padecía permitía podía podían ponían proseguía quería
  querría respondían sabía sabían salvaría seguían servían sería solía subía tenía tenían traía
  traían ungían veía vendían venía venían vivía yacía temía temían reñían podría
  acordáis andáis caigáis comprendéis conocéis creáis entendéis entenderéis escandalizaréis
  encontraréis estáis habéis hacéis hallaréis habláis lloráis molestáis observáis obraréis
  perdonáis podéis deseáis desatáis discurráis estorbéis sepáis seáis seréis sabéis sazonaréis
  queréis tendréis tenéis teméis turbéis veáis veréis vengáis beberéis reposaréis creísteis judíos`);

const quitar = (s) => s.replace(/[áéíóú]/g, (l) => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u" })[l]);

const MAPA = new Map(Object.entries(GRAFIAS));
for (const p of SIN_TILDE) MAPA.set(p, quitar(p));
for (const p of CON_TILDE) MAPA.set(quitar(p), p);

/** Palabras que hoy se escriben juntas. */
const JUNTAS = [
  [/al rededor/g, "alrededor"],
  [/en frente/g, "enfrente"],
  [/á fuera/g, "afuera"],
  [/(D|d)onde quiera/g, "$1ondequiera"],
  [/\bdo quiera/g, "doquiera"],
];

const PALABRA = /[\p{L}]+/gu;

function moderna(palabra) {
  const baja = palabra.toLowerCase();
  const nueva = baja.endsWith("ion") ? `${baja.slice(0, -3)}ión` : (MAPA.get(baja) ?? baja);
  if (EN_MINUSCULA.has(nueva) && palabra !== palabra.toUpperCase()) return nueva;
  if (nueva === baja) return palabra;
  if (palabra.length > 1 && palabra === palabra.toUpperCase()) return nueva.toUpperCase();
  return palabra[0] === palabra[0].toLowerCase() ? nueva : nueva[0].toUpperCase() + nueva.slice(1);
}

/**
 * @param {string} texto  Como está impreso; *entre asteriscos* lo que va en cursiva.
 * @param {[string, string][]} revisadas  Palabras de doble sentido revisadas en esta frase
 *   (mas/más, aun/aún, que/qué). Cada una debe aparecer una sola vez.
 */
export function actualizar(texto, revisadas = []) {
  let t = texto;
  for (const [antes, despues] of revisadas) {
    if (t.split(antes).length !== 2) throw new Error(`"${antes}" no aparece una vez en: ${texto}`);
    t = t.replace(antes, despues);
  }
  for (const [antes, despues] of JUNTAS) t = t.replace(antes, despues);
  t = t
    .replace(/Jesu-Christo/g, "Jesucristo")
    .replace(/ELOI, ELOI, LAMMA SABACTHANI/g, "Eloi, Eloi, lamma sabacthani")
    .replace(/\.{4,}/g, "...");
  return t.replace(PALABRA, moderna);
}

/** Reduce una palabra a su sonido, para comparar la antigua con la de hoy. */
const esqueleto = (s) =>
  quitar(s.toLowerCase())
    .replace(/joseph/g, "jose")
    .replace(/jerusalem/g, "jerusalen")
    .replace(/phelipe/g, "felipe")
    .replace(/genezaret/g, "genesaret")
    .replace(/espira/g, "expira")
    .replace(/espiro/g, "expiro")
    .replace(/ph/g, "f")
    .replace(/th/g, "t")
    .replace(/ch(?=r|anan|\b)/g, "c")
    .replace(/jericho/g, "jerico")
    .replace(/pp/g, "p")
    .replace(/dd/g, "d")
    .replace(/rrh/g, "rr")
    .replace(/y/g, "i")
    .replace(/[^\p{L}ñü]/gu, "");

/** Lanza un error si, letra por letra y salvo la ortografía, el texto dejó de ser el mismo. */
export function comprobar(antiguo, nuevo) {
  if (esqueleto(antiguo) !== esqueleto(nuevo)) {
    throw new Error(`Cambió una palabra:\n  ${antiguo}\n  ${nuevo}`);
  }
}
