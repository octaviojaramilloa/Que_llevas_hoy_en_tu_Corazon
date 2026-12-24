// Pasa el texto impreso de la Torres Amat (1882) a la ortografía de hoy, SIN cambiar palabras.
// Solo se cambian tildes, letras de la grafía antigua (Christo → Cristo) y palabras que hoy se
// escriben juntas (al rededor → alrededor). Todo cambio sale de estas listas: lo que no está, queda
// igual. `comprobar` revisa después que cada palabra siga siendo la misma.

const lista = (s) => s.trim().split(/\s+/);

/** Letras antiguas: nombres propios y algunas palabras. */
const GRAFIAS = {
  abiathar: "abiatar",
  alpheo: "alfeo",
  annás: "anás",
  arimathéa: "arimatea",
  bartholomé: "bartolomé",
  bartiméo: "bartimeo",
  bethania: "betania",
  bethlehem: "belén",
  bethsaida: "betsaida",
  caiphás: "caifás",
  capharnaum: "cafarnaúm",
  cephas: "cefas",
  cesaréa: "cesarea",
  chananéo: "cananeo",
  christo: "cristo",
  christos: "cristos",
  cleophas: "cleofás",
  corban: "corbán",
  cyreneo: "cireneo",
  dalmanutha: "dalmanuta",
  didymo: "dídimo",
  ennon: "enón",
  ephrem: "efrem",
  espirado: "expirado",
  espiró: "expiró",
  galiléa: "galilea",
  gabbatha: "gabbata",
  galiléo: "galileo",
  galiléos: "galileos",
  genezareth: "genesaret",
  gethsemaní: "getsemaní",
  gólgotha: "gólgota",
  hydrias: "hidrias",
  iduméa: "idumea",
  israél: "israel",
  jerichó: "jericó",
  jerusalem: "jerusalén",
  joseph: "josé",
  judéa: "judea",
  lithóstrotos: "litóstrotos",
  malcho: "malco",
  martha: "marta",
  matheo: "mateo",
  moysés: "moisés",
  myrrha: "mirra",
  nathanael: "natanael",
  nazareth: "nazaret",
  phariséos: "fariseos",
  phelipe: "felipe",
  philippo: "filipo",
  prorumpiendo: "prorrumpiendo",
  sadducéos: "saduceos",
  sichar: "sicar",
  sichem: "siquem",
  synagoga: "sinagoga",
  synagogas: "sinagogas",
  syrophenicia: "sirofenicia",
  thadeo: "tadeo",
  thomás: "tomás",
  tiberiades: "tiberíades",
  timéo: "timeo",
  tyro: "tiro",
  zebedéo: "zebedeo",
  aaron: "aarón",
  achaz: "acaz",
  achim: "aquim",
  adam: "adán",
  anna: "ana",
  archelao: "arquelao",
  arphaxad: "arfaxad",
  babylonia: "babilonia",
  barachias: "baraquías",
  bethphage: "betfagé",
  cainan: "cainán",
  chananéa: "cananea",
  corozain: "corozaín",
  cúidame: "cuídame",
  cyrene: "cirene",
  cyrino: "cirino",
  egypto: "egipto",
  elisabeth: "elisabet",
  emmanuel: "emanuel",
  emmaús: "emaús",
  ezechias: "ezequías",
  gazophylacio: "gazofilacio",
  genesareth: "genesaret",
  gomorrha: "gomorra",
  henoch: "henoc",
  iníquo: "inicuo",
  ituréa: "iturea",
  jechonías: "jeconías",
  jessé: "jesé",
  joanna: "joana",
  joathám: "joatán",
  josaphat: "josafat",
  lamech: "lamec",
  lysanias: "lisanias",
  mahath: "mahat",
  manassés: "manasés",
  mathat: "matat",
  mathatha: "matata",
  mathathías: "matatías",
  mathusalé: "matusalé",
  mathán: "matán",
  melchi: "melquí",
  naaman: "naamán",
  naasson: "naasón",
  nathán: "natán",
  nephthalim: "neftalim",
  phaleg: "faleg",
  phanuel: "fanuel",
  phariséo: "fariseo",
  pharés: "farés",
  prorumpirán: "prorrumpirán",
  rachel: "raquel",
  ruth: "rut",
  salathiel: "salatiel",
  seth: "set",
  sugeto: "sujeto",
  susanna: "susana",
  syria: "siria",
  tetrarcha: "tetrarca",
  thamar: "tamar",
  thare: "taré",
  theóphilo: "teófilo",
  trachonite: "traconite",
  zacharías: "zacarías",
  zacheo: "zaqueo",
  zelador: "celador",
  zizaña: "cizaña",
  ázymos: "ázimos",
  achaya: "acaya",
  amphípolis: "anfípolis",
  antiocheno: "antioqueno",
  antiochía: "antioquía",
  apollo: "apolo",
  apollonia: "apolonia",
  aristarcho: "aristarco",
  athenas: "atenas",
  athenienses: "atenienses",
  barjesus: "barjesús",
  barsabas: "barsabás",
  beréa: "berea",
  bithynia: "bitinia",
  cappadocia: "capadocia",
  chaldéa: "caldea",
  chanaan: "canaán",
  charan: "carán",
  chio: "quío",
  chypre: "chipre",
  corintho: "corinto",
  cyrenéos: "cireneos",
  drusilla: "drusila",
  egypcio: "egipcio",
  egypcios: "egipcios",
  elymas: "elimas",
  ephesinos: "efesinos",
  ephesios: "efesios",
  épheso: "éfeso",
  ethiope: "etíope",
  ethiopes: "etíopes",
  eutycho: "eutico",
  gallión: "galión",
  jason: "jasón",
  joppe: "jope",
  lycaonia: "licaonia",
  lycaónico: "licaónico",
  lycia: "licia",
  lydda: "lida",
  lydia: "lidia",
  lybia: "libia",
  lysias: "lisias",
  lystra: "listra",
  madian: "madián",
  mathías: "matías",
  mitylene: "mitilene",
  mnason: "mnasón",
  moloch: "moloc",
  mysia: "misia",
  pamphylia: "panfilia",
  papho: "pafo",
  parthos: "partos",
  pharaon: "faraón",
  phenice: "fenice",
  phenicia: "fenicia",
  philippos: "filipos",
  phrygia: "frigia",
  priscilla: "priscila",
  prochoro: "prócoro",
  pyrrho: "pirro",
  python: "pitón",
  rempham: "renfán",
  rhegio: "regio",
  rhodas: "rodas",
  rhodé: "rode",
  samothracia: "samotracia",
  saphira: "safira",
  sósthenes: "sóstenes",
  synedrio: "sinedrio",
  syracusa: "siracusa",
  tabitha: "tabita",
  tértullo: "tértulo",
  thalassa: "talasa",
  theodas: "teodas",
  thessalonicenses: "tesalonicenses",
  thessalónica: "tesalónica",
  thyatira: "tiatira",
  timothéo: "timoteo",
  tróphimo: "trófimo",
  tychico: "tíquico",
  tyranno: "tirano",
  tyrios: "tirios",
  cenchris: "cencris",
  agrippa: "agripa",
  apelles: "apeles",
  asyncrito: "asíncrito",
  cenchrea: "cencrea",
  estachis: "estaquis",
  illyrico: "ilírico",
  ingerido: "injerido",
  ingerirlos: "injerirlos",
  ingertado: "injertado",
  ingertados: "injertados",
  ingertas: "injertas",
  ingerto: "injerto",
  neréo: "nereo",
  olympiade: "olimpiade",
  phebé: "febe",
  philologo: "filólogo",
  phlegonte: "flegonte",
  quarto: "cuarto",
  tryphena: "trifena",
  tryphosa: "trifosa",
  achaico: "acaico",
  anathema: "anatema",
  chloé: "cloe",
  estéphanas: "estéfanas",
  sugetos: "sujetos",
  corinthios: "corintios",
  antiochia: "antioquía",
  prorumpe: "prorrumpe",
};

/** Grupos de personas: hoy van en minúscula. */
const EN_MINUSCULA = new Set(
  lista(`fariseos escribas saduceos herodianos judíos judío gentiles gentil sirofenicia
    fariseo galileo galileos samaritana samaritano samaritanos romanos israelita levitas`),
);

/** Tildes que hoy se quitan. */
const SIN_TILDE = lista(`
  á é ó ú fué vió dió crió pié piés tí vé dés fuése véle dínos hácia órden jóven imágen sábiamente
  éste ésta tomáreis añadióles arrendóla besóle diólos echóse encaminóse extendióla hallólos
  interrogóle levantóse llamólos mandóles marchóse preguntóle quedóle respondióle respondióles
  retiróse secóse viólos
  aplicóle conturbóse derramóle dióles encargóse estremecióse hallóle huyóse inclinóse iráse lavóse
  mostróles partióse preguntóles quedóse repartiólos replicóle replicóles sentóse subióse vióle
  vistióse volvióse díme díles hé orígen crímen ódio sér fé fuí dí ví judáica
  observáreis perdonáreis perseveráreis
  arrimóse avistóle cercólos contristóse curólos dále décimoquinto déle descubrióse despachóle dióle divulgóse empapóla encontrólos enderezóse entristecióse entráreis envióle envióles enviólos envolvióle estiróla estáte eliséo echaránse fátuo formóse fuéle holgóse hácese indignóse llamóla llamóle llegóse llevóle mezclóla mostróle movióse obligóse oyóse parecióme paróse pasóse pidióle quemarálas recibiólos recostóle rogóle siguióse suscitóse sábios tornaréme turbóse veránse vióse volvióle véte vírgen
  ásia série exámen estátuas desórden mosáica judáico acordóse apoderóse llenóse originóse maravillóse contóles mandólos mandóle
  mútua mútuamente lábios áscuas sábio dictámen resíduo ismaél oséas
  fátua inícuos dó héos gravámen`);

/** Tildes que hoy se ponen (palabra de hoy; la antigua es la misma sin esa tilde). */
const CON_TILDE = lista(`
  corazón razón sazón sinrazón bordón perdón ladrón varón celemín jordán simón sidón zaguán motín
  ademán ningún algún según también después jesús día días río mío míos mía raíz raíces oído oídos
  oída caído creído leído traído poseído poseída poseídos oír oírla oímos envío envía
  acudía acudían apercibía asistían atrevían bendecía cabían comía comían comprendían convenía
  crecía creían curaría debía debían decía decían despedía discurrían esparcían expelía había
  habían hacía herían instruía oía oían padecía permitía podía podían ponían proseguía quería
  querría respondían sabía sabían salvaría seguían servían sería solía subía tenía tenían traía
  traían ungían veía vendían venía venían vivía yacía temía temían reñían podría imponían recibían redargüía imponían recibían redargüía
  acordáis andáis caigáis comprendéis conocéis creáis entendéis entenderéis escandalizaréis
  encontraréis estáis habéis hacéis hallaréis habláis lloráis molestáis observáis obraréis
  perdonáis podéis deseáis desatáis discurráis estorbéis sepáis seáis seréis sabéis sazonaréis
  queréis tendréis tenéis teméis turbéis veáis veréis vengáis beberéis reposaréis creísteis judíos
  alegraríais tendrías amaría amaríais ardía cabrían ceñías concurrían conocía corrían creeríais defendía
  dejaríais descendía dirigían escribía habría habrían hablaría mías moriría pedía perseguían
  querían querías salían servía tendríais tendrían veían vivían volvía proseguían
  frío ríos refrán latín desdén oírle oírlo salomón cedrón traída
  acabáis acordéis adoráis adoraréis amáis améis apedreáis buscáis buscaréis andéis confiáis
  confirméis conoceréis conozcáis contristaréis creéis creeréis daréis debéis dejáis dejaréis
  diréis escandalicéis escucháis estéis gocéis habréis hagáis halléis intentáis juzgáis llamáis
  lloraréis llevéis moriréis padecéis pediréis pensáis penséis permanecéis perseveraréis plañiréis
  practiquéis procuráis pretendéis quebraréis quedéis queráis recibáis recibiréis reconozcáis
  paraíso simeón salmón zabulón magedán caída distraída seguía rompía caían compadecía complacía extendía volvían otorgaría coméis echáis echéis esperáis edificáis
  fabricáis juréis lloréis encontréis despreciéis ayunéis saludáis tentáis tocáis acusáis adornáis asustáis bebáis
  limpiáis necesitáis miréis haréis padeceréis reiréis responderéis comeréis pereceréis juzguéis reflexionáis tratáis traéis vayáis vendréis viviréis volveréis tengáis entendéis
  aborrecían acongojéis afán afectéis alacrán amón ángel aprobáis arranquéis arregléis atrevía bebéis bebía bebían caerían carecían cerráis coláis comáis compréis común concurría condenéis conoceré conocería creía cubrían darían debíais debías dejaría dejéis deshacían devoráis digáis dirigía discurría dispón entendían entráis entrarían entréis envíe envíes escarnecían estaría evitéis exijáis fortalecía galardón genealogía glotón guía guían guías habléis hacían hayáis huía ignoráis impedían impón insistían intercedían lleváis mesón mostráis ofrecían oídas oiréis oírse oráis orín pagáis paréis paséis pedían permanecía persistían plañían podáis podréis podrían pongáis porfía poseéis poseídas presumían prestáis prohibáis prohibía repetían reprendía reprendían reprobáis resistía respondéis respondía sabíais salía sentéis sigáis significaría solía solían sucedía sucedían sufría sufriréis temáis tendían tragáis traspasáis uséis valéis vedéis vendéis vestía vía volvéis esrón cosán naím
  oísteis serviréis ponía moráis sospecháis repartían subían conocían maravilláis timón poseía resplandecía distribuía metáis expondríais
  poseerían morarían conocerían maltratáis ardían crujían aguijón imponía traías perseguía confundía serón haría prorumpía oponía benjamín
  imagináis contradecían rechazáis esparcía convirtáis abstengáis mantenían residían parecía charlatán consumía montón soseguéis procedáis
  asustéis verían cumplían formáis daría desearía halláis resucitaría rincón patrón reconocían descubrían artimón persuadían hincharía caería
  acontecía toméis recibía serían vendía acabaréis miraréis oírnos oíd leída roído recién félix saúl mancomún areópago increíble rehúso cástor pólux
  vendría hallaría creíais caídos prohíbe pérsida sosípatro
  ofrecéis quedáis obedecéis empleéis avergonzáis cogéis obedezcáis abandonéis ignoréis ofrezcáis
  levantéis contengáis maldigáis volváis venguéis busquéis glorifiquéis ayudéis recatéis
  viváis procedéis aprendáis reinéis estimáis tratéis toleráis agraviáis defraudáis ganéis guardáis
  juntáis congregáis conserváis habríais hablaréis anunciaréis representaréis pentecostés murmuréis
  reconoceréis deberíais hallaríais ratifiquéis comuniquéis reconciliéis recogía teníais ejercitéis
  aguantáis diría mantenéis cometáis obréis decaído glorían tróade
  abandonáis judaísmo parecían provendría conocíais servíais tornáis habíais mordéis roéis destruyáis
  satisfaréis cumpliréis circuncidéis`);

const quitar = (s) => s.replace(/[áéíóú]/g, (l) => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u" })[l]);

const MAPA = new Map(Object.entries(GRAFIAS));
for (const p of SIN_TILDE) MAPA.set(p, quitar(p));
for (const p of CON_TILDE) MAPA.set(quitar(p), p);

/** Palabras que hoy se escriben juntas. */
const JUNTAS = [
  [/al rededor/g, "alrededor"],
  [/(Q|q)uien quiera que/g, "$1uienquiera que"],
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
    .replace(/Jesu\*-Christo/g, "Jesu*cristo")
    .replace(/ELOI, ELOI, LAMMA SABACTHANI/g, "Eloi, Eloi, lamma sabacthani")
    .replace(/\.{4,}/g, "...");
  return t.replace(PALABRA, moderna);
}

/** Reduce una palabra a su sonido, para comparar la antigua con la de hoy. */
const esqueleto = (s) =>
  quitar(s.toLowerCase())
    .replace(/adam/g, "adan")
    .replace(/joatham/g, "joatan")
    .replace(/archelao/g, "arquelao")
    .replace(/achaz/g, "acaz")
    .replace(/achim/g, "aquim")
    .replace(/ezechias/g, "ezequias")
    .replace(/rachel/g, "raquel")
    .replace(/barachias/g, "baraquias")
    .replace(/zacheo/g, "zaqueo")
    .replace(/zacharias/g, "zacarias")
    .replace(/tetrarcha/g, "tetrarca")
    .replace(/trachonite/g, "traconite")
    .replace(/melchi/g, "melqui")
    .replace(/jechonias/g, "jeconias")
    .replace(/iniquo/g, "inicuo")
    .replace(/sugeto/g, "sujeto")
    .replace(/achaico/g, "acaico")
    .replace(/chloe/g, "cloe")
    .replace(/zizaña/g, "cizaña")
    .replace(/zelador/g, "celador")
    .replace(/mm/g, "m")
    .replace(/ss/g, "s")
    .replace(/joseph/g, "jose")
    .replace(/jerusalem/g, "jerusalen")
    .replace(/phelipe/g, "felipe")
    .replace(/genezaret/g, "genesaret")
    .replace(/espira/g, "expira")
    .replace(/espiro/g, "expiro")
    .replace(/ph/g, "f")
    .replace(/th/g, "t")
    .replace(/ch(?=r|anan|ar\b|o\b|\b)/g, "c")
    .replace(/jericho/g, "jerico")
    .replace(/pp/g, "p")
    .replace(/dd/g, "d")
    .replace(/rrh/g, "rr")
    .replace(/bethlehem|betlehem/g, "belen")
    .replace(/sichem/g, "siquem")
    .replace(/nn/g, "n")
    .replace(/prorump/g, "prorrump")
    .replace(/mf/g, "nf")
    .replace(/renfam/g, "renfan")
    .replace(/drusilla/g, "drusila")
    .replace(/prochoro/g, "procoro")
    .replace(/antiochen/g, "antioquen")
    .replace(/antiochia/g, "antioquia")
    .replace(/charan/g, "caran")
    .replace(/chaldea/g, "caldea")
    .replace(/chanaan/g, "canaan")
    .replace(/rh(?=[aeio])/g, "r")
    .replace(/apollo/g, "apolo")
    .replace(/priscilla/g, "priscila")
    .replace(/achaya/g, "acaya")
    .replace(/tychico/g, "tiquico")
    .replace(/chio\b/g, "quio")
    .replace(/tertullo/g, "tertulo")
    .replace(/inger(?=t|id|irl)/g, "injer")
    .replace(/apelles/g, "apeles")
    .replace(/estachis/g, "estaquis")
    .replace(/illyrico/g, "ilirico")
    .replace(/quarto/g, "cuarto")
    .replace(/y/g, "i")
    .replace(/[^\p{L}ñü]/gu, "");

/** Lanza un error si, letra por letra y salvo la ortografía, el texto dejó de ser el mismo. */
export function comprobar(antiguo, nuevo) {
  if (esqueleto(antiguo) !== esqueleto(nuevo)) {
    throw new Error(`Cambió una palabra:\n  ${antiguo}\n  ${nuevo}`);
  }
}
