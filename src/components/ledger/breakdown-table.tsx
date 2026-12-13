import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { TOKEN_KINDS, rateFor, tokensFor } from "@/lib/token-kinds";
import { formatTokens, formatUSD } from "@/lib/format";
import type { CostBreakdown, Pricing, Usage } from "@/lib/types";

export function BreakdownTable({ usage, cost, pricing }: { usage: Usage; cost: CostBreakdown; pricing: Pricing }) {
  return (
    <table className="w-full text-[13px]">
      <caption className="sr-only">Tokens and cost by kind</caption>
      <thead>
        <tr className="text-left text-muted-foreground">
          <th scope="col" className="pb-2 font-medium">Kind</th>
          <th scope="col" className="pb-2 text-right font-medium">Tokens</th>
          <th scope="col" className="pb-2 text-right font-medium">Per 1M</th>
          <th scope="col" className="pb-2 text-right font-medium">Cost</th>
        </tr>
      </thead>
      <tbody>
        {TOKEN_KINDS.map((k) => {
          const tokens = tokensFor(k.kind, usage);
          return (
            <tr key={k.kind} className={cn("border-t", tokens === 0 && "text-muted-foreground")}>
              <th scope="row" className="py-2 text-left font-normal">
                <span className="inline-flex items-center gap-2">
                  <span className={`size-2 rounded-full ${k.dot}`} aria-hidden />
                  {k.label}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button type="button" aria-label={`About ${k.label} tokens`} className="rounded text-muted-foreground hover:text-foreground">
                        <Info className="size-3.5" aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>{k.hint}</TooltipContent>
                  </Tooltip>
                </span>
              </th>
              <td className="py-2 text-right font-mono tabular-nums">{formatTokens(tokens)}</td>
              <td className="py-2 text-right font-mono tabular-nums">${rateFor(k.kind, pricing).toFixed(2)}</td>
              <td className="py-2 text-right font-mono tabular-nums">{formatUSD(cost[k.kind])}</td>
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        <tr className="border-t font-medium">
          <th scope="row" className="py-2 text-left font-medium">Total</th>
          <td className="py-2 text-right font-mono tabular-nums">{formatTokens(usage.totalTokens)}</td>
          <td />
          <td className="py-2 text-right font-mono tabular-nums">{formatUSD(cost.total)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
