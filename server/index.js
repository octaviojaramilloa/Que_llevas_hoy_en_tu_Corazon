import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { generarRespuesta } from "./responder.js";
import { registrarUso, obtenerEstadisticas, estadisticasConfiguradas } from "./estadisticas.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.set("trust proxy", true);
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

const LIMITE_MENSAJES_POR_DIA = 5;
const UN_DIA_MS = 24 * 60 * 60 * 1000;
const usoPorIp = new Map();

function limitarPorIp(req, res, next) {
  const ip = req.ip;
  const ahora = Date.now();
  const registro = usoPorIp.get(ip);

  if (!registro || ahora - registro.desde > UN_DIA_MS) {
    usoPorIp.set(ip, { cantidad: 1, desde: ahora });
    return next();
  }

  if (registro.cantidad >= LIMITE_MENSAJES_POR_DIA) {
    return res.status(429).json({
      error: `Llegaste al límite de ${LIMITE_MENSAJES_POR_DIA} mensajes por día. Vuelve mañana para compartir otro momento.`
    });
  }

  registro.cantidad++;
  next();
}

app.post("/api/responder", limitarPorIp, async (req, res) => {
  try {
    const { mensaje } = req.body || {};
    const respuesta = await generarRespuesta(mensaje);
    res.json(respuesta);
    registrarUso(respuesta.tema).catch(() => {});
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// Estadísticas internas (no enlazadas desde la app): cuántos mensajes se respondieron y por qué
// tema. Requiere ADMIN_TOKEN configurado; sin él, el endpoint queda deshabilitado.
app.get("/api/estadisticas", async (req, res) => {
  const token = process.env.ADMIN_TOKEN;
  if (!token || req.query.token !== token) {
    return res.status(404).end();
  }
  if (!estadisticasConfiguradas()) {
    return res.status(503).json({ error: "UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN no configurados." });
  }
  res.json(await obtenerEstadisticas());
});

app.listen(PORT, () => {
  console.log(`Un momento con la Palabra escuchando en http://localhost:${PORT}`);
});
