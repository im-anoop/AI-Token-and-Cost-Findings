import type { ModelInfo } from "./types";

function num(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

/** Server-side configuration. Never import this from a client component. */
export const serverConfig = {
  get apiKey() {
    return process.env.GEMINI_API_KEY ?? "";
  },
  model: process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
  maxChatChars: num("MAX_CHAT_CHARS", 200_000),
  maxMessageChars: num("MAX_MESSAGE_CHARS", 20_000),
  rateLimitPerMinute: num("RATE_LIMIT_PER_MINUTE", 20),
};

export function getModelInfo(): ModelInfo {
  return {
    name: serverConfig.model,
    contextWindow: num("MAX_CONTEXT_TOKENS", 1_048_576),
    maxMessageChars: serverConfig.maxMessageChars,
    pricing: {
      inputPerM: num("PRICE_INPUT_PER_M", 0.3),
      cachedInputPerM: num("PRICE_CACHED_INPUT_PER_M", 0.03),
      outputPerM: num("PRICE_OUTPUT_PER_M", 2.5),
    },
  };
}
