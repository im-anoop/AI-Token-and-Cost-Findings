import { TOKEN_KINDS, costFor } from "@/lib/token-kinds";
import { formatPercent, formatUSD } from "@/lib/format";
import type { CostBreakdown } from "@/lib/types";

/** Where the money went: one segment per kind of token, sized by cost. */
export function CostBar({ cost }: { cost: CostBreakdown }) {
  const label = TOKEN_KINDS.map((k) => {
    const share = cost.total > 0 ? costFor(k.kind, cost) / cost.total : 0;
    return `${k.label} ${formatPercent(share)}`;
  }).join(", ");

  return (
    <div role="img" aria-label={`Cost split: ${label}`} className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
      {cost.total > 0 &&
        TOKEN_KINDS.map((k) => {
          const value = costFor(k.kind, cost);
          if (value <= 0) return null;
          return (
            <div
              key={k.kind}
              className={`bar-seg ${k.bar} min-w-1 first:rounded-l-full last:rounded-r-full`}
              style={{ flexGrow: value / cost.total, flexBasis: 0 }}
              title={`${k.label}: ${formatUSD(value)}`}
            />
          );
        })}
    </div>
  );
}
