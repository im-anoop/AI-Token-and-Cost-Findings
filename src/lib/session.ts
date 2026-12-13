import { addUsage, calculateCost, EMPTY_USAGE } from "./pricing";
import type { ChatMessage, CostBreakdown, Pricing, Usage, WireMessage } from "./types";

export interface SessionTotals {
  usage: Usage;
  cost: CostBreakdown;
  /** Replies that have reported usage and are included in the totals. */
  billedReplies: number;
  /** Replies that finished without a usage report (for example, stopped early). */
  unbilledReplies: number;
}

export function summarizeSession(messages: ChatMessage[], pricing: Pricing): SessionTotals {
  let usage = EMPTY_USAGE;
  let billedReplies = 0;
  let unbilledReplies = 0;

  for (const m of messages) {
    if (m.role !== "model" || m.status === "streaming") continue;
    if (m.usage) {
      usage = addUsage(usage, m.usage);
      billedReplies += 1;
    } else {
      unbilledReplies += 1;
    }
  }
  return { usage, cost: calculateCost(usage, pricing), billedReplies, unbilledReplies };
}

/** Messages that make up the conversation as the model sees it. */
export function toWire(messages: ChatMessage[]): WireMessage[] {
  return messages
    .filter((m) => m.text.trim().length > 0 && m.status !== "streaming")
    .map((m) => ({ role: m.role, text: m.text }));
}

export function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
