import { calculateCost } from "@/lib/pricing";
import { formatTokens, formatUSD } from "@/lib/format";
import type { ChatMessage, Pricing } from "@/lib/types";

/** One row per reply. The bars make the growth of each turn's cost visible. */
export function TurnList({ messages, pricing }: { messages: ChatMessage[]; pricing: Pricing }) {
  const turns = messages
    .filter((m) => m.role === "model" && m.status !== "streaming")
    .map((m, i) => ({ id: m.id, n: i + 1, usage: m.usage }))
    .map((t) => ({ ...t, cost: t.usage ? calculateCost(t.usage, pricing).total : null }));

  if (turns.length === 0) return null;
  const max = Math.max(...turns.map((t) => t.cost ?? 0), Number.EPSILON);

  return (
    <section aria-labelledby="turns-label">
      <h2 id="turns-label" className="text-sm font-semibold">Cost per reply</h2>
      <ol className="mt-3 space-y-2.5">
        {turns.map((t) => (
          <li key={t.id} className="text-[13px]">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-muted-foreground">Reply {t.n}</span>
              {t.usage && t.cost !== null ? (
                <span className="font-mono tabular-nums">
                  <span className="text-muted-foreground">
                    {formatTokens(t.usage.promptTokens)} in, {formatTokens(t.usage.outputTokens + t.usage.thinkingTokens)} out
                  </span>
                  <span className="ml-3 font-medium">{formatUSD(t.cost)}</span>
                </span>
              ) : (
                <span className="text-muted-foreground">No usage reported</span>
              )}
            </div>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-muted" aria-hidden>
              <div className="bar-seg h-full rounded-full bg-primary" style={{ width: `${((t.cost ?? 0) / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
