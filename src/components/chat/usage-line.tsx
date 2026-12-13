import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { calculateCost, freshInputTokens } from "@/lib/pricing";
import { formatTokens, formatUSD } from "@/lib/format";
import type { Pricing, Usage } from "@/lib/types";

function Stat({ dot, label, value }: { dot: string; label: string; value: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`size-1.5 rounded-full ${dot}`} aria-hidden />
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono tabular-nums">{formatTokens(value)}</span>
    </span>
  );
}

/** Per-reply receipt shown under each model message. */
export function UsageLine({ usage, pricing }: { usage: Usage; pricing: Pricing }) {
  const cost = calculateCost(usage, pricing);

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs" aria-label="Token usage for this reply">
      <Stat dot="bg-tok-input" label="in" value={freshInputTokens(usage)} />
      {usage.cachedTokens > 0 && <Stat dot="bg-tok-cached" label="cached" value={usage.cachedTokens} />}
      <Stat dot="bg-tok-output" label="out" value={usage.outputTokens} />
      {usage.thinkingTokens > 0 && <Stat dot="bg-tok-thinking" label="thinking" value={usage.thinkingTokens} />}
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="cursor-default font-mono font-medium tabular-nums">{formatUSD(cost.total)}</span>
        </TooltipTrigger>
        <TooltipContent>Cost of this one reply, including re-sending the chat before it.</TooltipContent>
      </Tooltip>
    </div>
  );
}
