import Anthropic from "@anthropic-ai/sdk";

const apiKey = process.env.ANTHROPIC_API_KEY;
const model = process.env.CLAUDE_MODEL || "claude-haiku-4-5-20251001";

let client = null;
function getClient() {
  if (!apiKey) return null;
  if (!client) client = new Anthropic({ apiKey });
  return client;
}

export function claudeConfigurado() {
  return Boolean(apiKey);
}

export async function preguntarClaude(prompt, maxTokens = 300) {
  const anthropic = getClient();
  if (!anthropic) {
    throw new Error("ANTHROPIC_API_KEY no está configurada. Copia .env.example a .env y agrega tu clave.");
  }
  const respuesta = await anthropic.messages.create({
    model,
    max_tokens: maxTokens,
    messages: [{ role: "user", content: prompt }]
  });
  return respuesta.content
    .map(bloque => (bloque.type === "text" ? bloque.text : ""))
    .join("")
    .trim();
}
