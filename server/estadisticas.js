const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

const CLAVE_TOTAL = "estadisticas:total";
const CLAVE_TEMAS = "estadisticas:temas";

// Respaldo en memoria: funciona sin ninguna cuenta externa, pero se reinicia en cada redeploy.
// Si más adelante se configura Upstash, las lecturas pasan a usar Redis (persistente) sin tocar
// este archivo de nuevo.
const memoria = { total: 0, porTema: {} };

export function estadisticasConfiguradas() {
  return Boolean(REDIS_URL && REDIS_TOKEN);
}

async function comando(partes) {
  if (!estadisticasConfiguradas()) return null;
  const url = `${REDIS_URL}/${partes.map(encodeURIComponent).join("/")}`;
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${REDIS_TOKEN}` } });
    if (!res.ok) throw new Error(`Redis respondió ${res.status}`);
    const data = await res.json();
    return data.result;
  } catch (e) {
    console.warn("Estadísticas: no se pudo hablar con Redis:", e.message);
    return null;
  }
}

// No bloquea ni rompe la respuesta al usuario si Redis falla: es solo conteo interno.
export async function registrarUso(tema) {
  memoria.total++;
  if (tema) memoria.porTema[tema] = (memoria.porTema[tema] || 0) + 1;

  await comando(["incr", CLAVE_TOTAL]);
  if (tema) await comando(["hincrby", CLAVE_TEMAS, tema, "1"]);
}

export async function obtenerEstadisticas() {
  if (!estadisticasConfiguradas()) {
    return { total: memoria.total, porTema: memoria.porTema, persistente: false };
  }

  const [total, temasRaw] = await Promise.all([
    comando(["get", CLAVE_TOTAL]),
    comando(["hgetall", CLAVE_TEMAS])
  ]);

  const porTema = {};
  if (Array.isArray(temasRaw)) {
    for (let i = 0; i < temasRaw.length; i += 2) {
      porTema[temasRaw[i]] = Number(temasRaw[i + 1]) || 0;
    }
  }

  return { total: Number(total) || 0, porTema, persistente: true };
}
