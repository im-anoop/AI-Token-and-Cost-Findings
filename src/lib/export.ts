import { calculateCost } from "./pricing";
import type { ChatMessage, Pricing } from "./types";

/** Builds a CSV with one row per model reply that has reported usage. */
export function buildLedgerCsv(messages: ChatMessage[], pricing: Pricing): string {
  const header = [
    "turn",
    "prompt_tokens",
    "cached_tokens",
    "output_tokens",
    "thinking_tokens",
    "total_tokens",
    "input_usd",
    "cached_usd",
    "output_usd",
    "thinking_usd",
    "total_usd",
  ];

  const rows: string[][] = [];
  let turn = 0;
  for (const m of messages) {
    if (m.role !== "model") continue;
    turn += 1;
    if (!m.usage) continue;
    const c = calculateCost(m.usage, pricing);
    rows.push([
      String(turn),
      String(m.usage.promptTokens),
      String(m.usage.cachedTokens),
      String(m.usage.outputTokens),
      String(m.usage.thinkingTokens),
      String(m.usage.totalTokens),
      c.input.toFixed(8),
      c.cached.toFixed(8),
      c.output.toFixed(8),
      c.thinking.toFixed(8),
      c.total.toFixed(8),
    ]);
  }
  return [header, ...rows].map((r) => r.join(",")).join("\n");
}

export function downloadText(filename: string, content: string, mime = "text/csv") {
  const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
