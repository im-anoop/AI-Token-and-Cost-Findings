import type { CostBreakdown, Pricing, Usage } from "./types";
import { freshInputTokens } from "./pricing";

export type TokenKind = "input" | "cached" | "output" | "thinking";

export interface TokenKindMeta {
  kind: TokenKind;
  label: string;
  hint: string;
  /** Tailwind classes. Written out in full so Tailwind can detect them. */
  dot: string;
  bar: string;
}

export const TOKEN_KINDS: TokenKindMeta[] = [
  {
    kind: "input",
    label: "Input",
    hint: "Your messages plus the whole chat so far, re-sent with every request, at full price.",
    dot: "bg-tok-input",
    bar: "bg-tok-input",
  },
  {
    kind: "cached",
    label: "Cached input",
    hint: "Part of the input Gemini recognised from earlier requests and billed at a discount.",
    dot: "bg-tok-cached",
    bar: "bg-tok-cached",
  },
  {
    kind: "output",
    label: "Output",
    hint: "The reply you can read.",
    dot: "bg-tok-output",
    bar: "bg-tok-output",
  },
  {
    kind: "thinking",
    label: "Thinking",
    hint: "Hidden reasoning the model does before replying. Billed at the output rate.",
    dot: "bg-tok-thinking",
    bar: "bg-tok-thinking",
  },
];

export function tokensFor(kind: TokenKind, usage: Usage): number {
  switch (kind) {
    case "input":
      return freshInputTokens(usage);
    case "cached":
      return usage.cachedTokens;
    case "output":
      return usage.outputTokens;
    case "thinking":
      return usage.thinkingTokens;
  }
}

export function rateFor(kind: TokenKind, pricing: Pricing): number {
  switch (kind) {
    case "input":
      return pricing.inputPerM;
    case "cached":
      return pricing.cachedInputPerM;
    case "output":
    case "thinking":
      return pricing.outputPerM;
  }
}

export function costFor(kind: TokenKind, cost: CostBreakdown): number {
  return cost[kind];
}
