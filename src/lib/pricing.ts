import type { CostBreakdown, Pricing, Usage } from "./types";

const PER_MILLION = 1_000_000;

export const EMPTY_USAGE: Usage = {
  promptTokens: 0,
  cachedTokens: 0,
  outputTokens: 0,
  thinkingTokens: 0,
  totalTokens: 0,
};

export function addUsage(a: Usage, b: Usage): Usage {
  return {
    promptTokens: a.promptTokens + b.promptTokens,
    cachedTokens: a.cachedTokens + b.cachedTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    thinkingTokens: a.thinkingTokens + b.thinkingTokens,
    totalTokens: a.totalTokens + b.totalTokens,
  };
}

/**
 * Gemini reports `promptTokens` including cached tokens, so the fresh
 * (full-price) input is the difference. Thinking tokens are billed as output.
 */
export function freshInputTokens(usage: Usage): number {
  return Math.max(0, usage.promptTokens - usage.cachedTokens);
}

export function calculateCost(usage: Usage, pricing: Pricing): CostBreakdown {
  const input = (freshInputTokens(usage) * pricing.inputPerM) / PER_MILLION;
  const cached = (usage.cachedTokens * pricing.cachedInputPerM) / PER_MILLION;
  const output = (usage.outputTokens * pricing.outputPerM) / PER_MILLION;
  const thinking = (usage.thinkingTokens * pricing.outputPerM) / PER_MILLION;
  return { input, cached, output, thinking, total: input + cached + output + thinking };
}

/** Cost of sending `tokens` as fresh input, with no caching. */
export function inputCostFor(tokens: number, pricing: Pricing): number {
  return (tokens * pricing.inputPerM) / PER_MILLION;
}
