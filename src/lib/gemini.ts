import "server-only";
import { GoogleGenAI, type Content, type GenerateContentResponseUsageMetadata } from "@google/genai";
import { serverConfig } from "./config";
import type { Usage, WireMessage } from "./types";

let client: GoogleGenAI | null = null;

export function getClient(): GoogleGenAI {
  if (!serverConfig.apiKey) {
    throw new MissingApiKeyError();
  }
  client ??= new GoogleGenAI({ apiKey: serverConfig.apiKey });
  return client;
}

export class MissingApiKeyError extends Error {
  constructor() {
    super("GEMINI_API_KEY is not configured on the server.");
    this.name = "MissingApiKeyError";
  }
}

export function toContents(messages: WireMessage[]): Content[] {
  return messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] }));
}

export function toUsage(meta: GenerateContentResponseUsageMetadata | undefined): Usage | null {
  if (!meta || meta.promptTokenCount === undefined) return null;
  const promptTokens = meta.promptTokenCount ?? 0;
  const outputTokens = meta.candidatesTokenCount ?? 0;
  const thinkingTokens = meta.thoughtsTokenCount ?? 0;
  return {
    promptTokens,
    cachedTokens: meta.cachedContentTokenCount ?? 0,
    outputTokens,
    thinkingTokens,
    totalTokens: meta.totalTokenCount ?? promptTokens + outputTokens + thinkingTokens,
  };
}

/** Maps SDK failures to short, user-safe messages. */
export function describeError(err: unknown): { status: number; message: string } {
  if (err instanceof MissingApiKeyError) {
    return { status: 500, message: "The server has no Gemini API key. Set GEMINI_API_KEY and redeploy." };
  }
  const raw = err instanceof Error ? err.message : String(err);
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(raw)) {
    return { status: 429, message: "Gemini rate limit or quota reached. Wait a moment and try again." };
  }
  if (/API key|API_KEY_INVALID|401|403|PERMISSION_DENIED/i.test(raw)) {
    return { status: 502, message: "Gemini rejected the API key. Check GEMINI_API_KEY and its permissions." };
  }
  if (/SAFETY|blocked/i.test(raw)) {
    return { status: 422, message: "Gemini blocked this request for safety reasons." };
  }
  return { status: 502, message: "Gemini could not complete the request. Try again." };
}
