import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { YoutubeTranscript } from "youtube-transcript";
import { preguntarClaude, claudeConfigurado } from "./claude.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cachePath = path.join(__dirname, "..", "data", "palabra-del-dia.json");
const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID || "UCH_7yMvvSYOhpbpVOOEz7vw";

async function obtenerUltimoVideoEvangelio() {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se pudo leer el feed del canal (HTTP ${res.status})`);
  const xml = await res.text();

  const entradas = xml.split("<entry>").slice(1);
  for (const bloque of entradas) {
    const tituloMatch = bloque.match(/<title>([\s\S]*?)<\/title>/);
    const idMatch = bloque.match(/<yt:videoId>([\s\S]*?)<\/yt:videoId>/);
    const fechaMatch = bloque.match(/<published>([\s\S]*?)<\/published>/);
    if (!tituloMatch || !idMatch) continue;
    const titulo = tituloMatch[1].trim();
    if (/evangelio de hoy/i.test(titulo)) {
      return {
        titulo,
        videoId: idMatch[1].trim(),
        publicado: fechaMatch ? fechaMatch[1].trim() : null
      };
    }
  }
  return null;
}

async function obtenerTranscripcion(videoId) {
  let partes;
  try {
    partes = await YoutubeTranscript.fetchTranscript(videoId, { lang: "es" });
  } catch {
    partes = await YoutubeTranscript.fetchTranscript(videoId);
  }
  return partes.map(p => p.text).join(" ");
}

async function generarReflexion(transcripcion, titulo) {
  if (!claudeConfigurado()) {
    return {
      referencia: "Evangelio de hoy",
      texto: `Reflexión no generada automáticamente (falta configurar ANTHROPIC_API_KEY en .env). Video: "${titulo}".`
    };
  }

  const prompt =
    "A continuación tienes la transcripción automática (puede tener errores de reconocimiento de voz) de un " +
    "video católico donde un sacerdote comenta el Evangelio del día. Con base ÚNICAMENTE en este texto:\n\n" +
    "1. Identifica la cita bíblica del Evangelio (libro, capítulo y versículos) si se menciona.\n" +
    "2. Escribe una reflexión breve y cálida en español (3 a 5 frases), dirigida a 'tú', fiel al contenido " +
    "escuchado, sin inventar nada que no esté respaldado por la transcripción.\n\n" +
    "Responde SOLO con un JSON exacto, sin texto adicional, con este formato:\n" +
    '{"referencia": "Evangelio: <cita o \'no identificada\'>", "texto": "<reflexion>"}' +
    "\n\n" +
    `Transcripción:\n"""${transcripcion.slice(0, 6000)}"""`;

  const respuesta = await preguntarClaude(prompt, 500);
  try {
    const jsonMatch = respuesta.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : respuesta);
    return { referencia: parsed.referencia || "Evangelio de hoy", texto: parsed.texto || "" };
  } catch {
    return { referencia: "Evangelio de hoy", texto: respuesta };
  }
}

export async function actualizarPalabraDelDia() {
  const video = await obtenerUltimoVideoEvangelio();
  if (!video) {
    throw new Error("No se encontró ningún video 'EVANGELIO DE HOY' reciente en el canal.");
  }

  const transcripcion = await obtenerTranscripcion(video.videoId);
  const { referencia, texto } = await generarReflexion(transcripcion, video.titulo);

  const resultado = {
    fecha: new Date().toISOString(),
    fechaLegible: new Date().toLocaleDateString("es-ES", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric"
    }),
    referencia,
    texto,
    videoUrl: `https://www.youtube.com/watch?v=${video.videoId}`,
    tituloVideo: video.titulo
  };

  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  fs.writeFileSync(cachePath, JSON.stringify(resultado, null, 2), "utf-8");
  return resultado;
}

export function leerPalabraDelDiaCacheada() {
  if (!fs.existsSync(cachePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(cachePath, "utf-8"));
  } catch {
    return null;
  }
}
