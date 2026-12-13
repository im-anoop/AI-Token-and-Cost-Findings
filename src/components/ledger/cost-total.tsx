import { formatTokens, formatUSD } from "@/lib/format";
import type { SessionTotals } from "@/lib/session";

export function CostTotal({ totals }: { totals: SessionTotals }) {
  const { cost, usage, billedReplies } = totals;
  return (
    <section aria-labelledby="session-cost-label">
      <h2 id="session-cost-label" className="text-[13px] font-medium text-muted-foreground">
        Session cost
      </h2>
      <p className="mt-1 font-mono text-[2.5rem] font-medium leading-none tracking-tight tabular-nums" data-testid="session-cost">
        {formatUSD(cost.total)}
      </p>
      <p className="mt-2 text-[13px] text-muted-foreground">
        {billedReplies === 0
          ? "Nothing billed yet. Send a message to start the meter."
          : `${formatTokens(usage.totalTokens)} tokens billed across ${billedReplies} ${billedReplies === 1 ? "reply" : "replies"}`}
      </p>
    </section>
  );
}
