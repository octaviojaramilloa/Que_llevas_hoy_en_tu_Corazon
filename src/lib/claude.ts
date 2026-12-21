import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { PreguntarIA } from "@/lib/responder/clasificar-ia";

const MODELO_POR_DEFECTO = "claude-haiku-4-5-20251001";

let cliente: Anthropic | null = null;

/**
 * Devuelve la función para preguntarle a Claude, o null si no hay ANTHROPIC_API_KEY (en ese caso
 * la app sigue funcionando solo con palabras clave). La clave nunca sale del servidor.
 */
export function obtenerPreguntarClaude(): PreguntarIA | null {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  cliente ??= new Anthropic({ apiKey, timeout: 10_000, maxRetries: 1 });
  const anthropic = cliente;
  const model = process.env.CLAUDE_MODEL || MODELO_POR_DEFECTO;

  return async (prompt, maxTokens) => {
    const respuesta = await anthropic.messages.create({
      model,
      max_tokens: maxTokens,
      messages: [{ role: "user", content: prompt }],
    });
    return respuesta.content
      .map((bloque) => (bloque.type === "text" ? bloque.text : ""))
      .join("")
      .trim();
  };
}
