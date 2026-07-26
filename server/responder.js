import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { preguntarClaude, claudeConfigurado } from "./claude.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, "..", "data", "versiculos.json");
const base = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

const DIACRITICOS = new RegExp("[\\u0300-\\u036f]", "g");

function normalizar(txt) {
  return txt.toLowerCase().normalize("NFD").replace(DIACRITICOS, "");
}

function contienePalabra(texto, palabra) {
  const escapada = palabra.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  const regex = new RegExp("(^|[^a-z0-9])" + escapada + "([^a-z0-9]|$)");
  return regex.test(texto);
}

function buscarPorPalabrasClave(mensaje) {
  const texto = normalizar(mensaje);
  let mejor = null;
  let mejorScore = 0;
  for (const v of base.versiculos) {
    let score = 0;
    for (const kw of v.keywords) {
      if (contienePalabra(texto, normalizar(kw))) score++;
    }
    if (score > mejorScore) {
      mejorScore = score;
      mejor = v;
    }
  }
  return mejor;
}
async function clasificarConIA(mensaje, palabraHoy) {
  if (!claudeConfigurado()) return null;
  try {
    const temas = base.versiculos.map(v => v.tema);
    const contextoDia =
      palabraHoy && palabraHoy.texto
        ? `\n\nContexto opcional (reflexión del Evangelio de hoy, úsalo solo como referencia de matiz, no cambia la lista de temas válidos): "${palabraHoy.texto}"`
        : "";
    const prompt =
      "Eres un clasificador. Lee el mensaje de una persona y elige EXACTAMENTE uno de estos temas de la lista, " +
      "el que mejor represente lo que siente o necesita. Responde SOLO con el nombre exacto del tema, sin " +
      "explicación ni puntuación adicional. Si ninguno encaja razonablemente, responde solo NINGUNO.\n\n" +
      `Temas disponibles: ${temas.join(", ")}\n\n` +
      `Mensaje de la persona: "${mensaje}"${contextoDia}`;

    const respuesta = await preguntarClaude(prompt, 20);
    const limpio = normalizar(respuesta);
    if (!limpio || limpio.includes("ninguno")) return null;
    return (
      base.versiculos.find(
        v => limpio.includes(normalizar(v.tema)) || normalizar(v.tema).includes(limpio)
      ) || null
    );
  } catch (e) {
    console.warn("Clasificación con IA falló, usando búsqueda por palabras clave:", e.message);
    return null;
  }
}

function elegirAlAzar(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function generarRespuesta(mensaje, palabraHoy) {
  if (!mensaje || !mensaje.trim()) {
    throw new Error("El mensaje está vacío.");
  }

  // Prioridad 1: coincidencia exacta por palabras clave (más confiable para temas concretos
  // como salud, dinero, familia, etc.)
  let temaEncontrado = buscarPorPalabrasClave(mensaje);

  // Prioridad 2: si no hay coincidencia clara por palabras clave, usar IA para interpretar
  // mensajes más implícitos.
  if (!temaEncontrado) {
    temaEncontrado = await clasificarConIA(mensaje, palabraHoy);
  }

  // Cada tema tiene varias opciones de versículo; se elige una al azar para no repetir
  // siempre lo mismo ante mensajes similares.
  const mejor = temaEncontrado
    ? { tema: temaEncontrado.tema, ...elegirAlAzar(temaEncontrado.opciones) }
    : base.fallback[Math.floor(Math.random() * base.fallback.length)];

  return {
    tema: mejor.tema,
    referencia: mejor.ref,
    texto: mejor.texto,
    apertura: elegirAlAzar(base.aperturas),
    reflexion: mejor.reflexion,
    cierre: elegirAlAzar(base.cierres),
    oracion: mejor.oracion
  };
}