export type Role = "user" | "model";

/** Raw token counts reported by Gemini for one request. */
export interface Usage {
  /** Everything sent to the model, including cached tokens. */
  promptTokens: number;
  /** Portion of the prompt served from cache (billed at a lower rate). */
  cachedTokens: number;
  /** Visible reply tokens. */
  outputTokens: number;
  /** Hidden reasoning tokens. Billed at the output rate. */
  thinkingTokens: number;
  totalTokens: number;
}

export interface Pricing {
  /** USD per 1M tokens. */
  inputPerM: number;
  cachedInputPerM: number;
  outputPerM: number;
}

export interface CostBreakdown {
  input: number;
  cached: number;
  output: number;
  thinking: number;
  total: number;
}

export interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  /** Present on model messages once Gemini reports usage. */
  usage?: Usage;
  status: "streaming" | "done" | "stopped";
}

export interface ModelInfo {
  name: string;
  contextWindow: number;
  maxMessageChars: number;
  pricing: Pricing;
}

/** Newline-delimited JSON events streamed from /api/chat. */
export type StreamEvent =
  | { type: "text"; text: string }
  | { type: "usage"; usage: Usage }
  | { type: "error"; message: string };

export interface WireMessage {
  role: Role;
  text: string;
}
