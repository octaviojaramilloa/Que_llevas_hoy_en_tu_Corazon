import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cron from "node-cron";
import { generarRespuesta } from "./responder.js";
import { actualizarPalabraDelDia, leerPalabraDelDiaCacheada } from "./palabraDelDia.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.post("/api/responder", async (req, res) => {
  try {
    const { mensaje } = req.body || {};
    const palabraHoy = leerPalabraDelDiaCacheada();
    const respuesta = await generarRespuesta(mensaje, palabraHoy);
    res.json(respuesta);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/palabra-hoy", (req, res) => {
  res.json(leerPalabraDelDiaCacheada() || null);
});

app.post("/api/palabra-hoy/actualizar", async (req, res) => {
  try {
    const resultado = await actualizarPalabraDelDia();
    res.json(resultado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Un momento con la Palabra escuchando en http://localhost:${PORT}`);
});

// Actualiza la Palabra del día automáticamente todos los días a las 7:00 AM (hora del servidor)
cron.schedule("0 7 * * *", () => {
  actualizarPalabraDelDia()
    .then(() => console.log("Palabra del día actualizada."))
    .catch(err => console.error("No se pudo actualizar la Palabra del día:", err.message));
});
