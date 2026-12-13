import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatPercent, formatTokens, formatUSD } from "@/lib/format";
import { inputCostFor } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import type { ModelInfo } from "@/lib/types";

interface ContextMeterProps {
  model: ModelInfo;
  history: { tokens: number | null; loading: boolean; error: string | null };
  onRecount: () => void;
  disabled: boolean;
}

/** Exact size of the chat right now, from Gemini's countTokens. */
export function ContextMeter({ model, history, onRecount, disabled }: ContextMeterProps) {
  const tokens = history.tokens ?? 0;
  const share = tokens / model.contextWindow;
  const percent = tokens > 0 ? Math.max(share * 100, 1) : 0;

  return (
    <section aria-labelledby="chat-size-label">
      <div className="flex items-center justify-between gap-2">
        <h2 id="chat-size-label" className="text-sm font-semibold">Chat size now</h2>
        <Button variant="ghost" size="sm" onClick={onRecount} disabled={disabled || history.loading} aria-label="Recount tokens in the full chat">
          <RefreshCw className={cn(history.loading && "animate-spin motion-reduce:animate-none")} aria-hidden />
          Recount
        </Button>
      </div>

      <p className="mt-1 font-mono text-xl font-medium tabular-nums">
        {history.tokens === null ? "–" : formatTokens(history.tokens)}
        <span className="ml-1.5 font-sans text-[13px] font-normal text-muted-foreground">tokens</span>
      </p>

      <Progress
        value={percent}
        aria-label="Share of the context window used"
        className="mt-3"
        indicatorClassName="bg-tok-input"
      />
      <p className="mt-2 text-[13px] text-muted-foreground">
        {formatPercent(share)} of the {formatTokens(model.contextWindow)}-token window.
      </p>

      {history.tokens !== null && history.tokens > 0 && (
        <p className="mt-3 text-[13px] leading-5">
          Your next message re-sends all of this:{" "}
          <span className="font-mono font-medium tabular-nums">{formatUSD(inputCostFor(history.tokens, model.pricing))}</span> in
          input alone, before any reply.
        </p>
      )}
      {history.error && <p className="mt-2 text-[13px] text-destructive">{history.error}</p>}
    </section>
  );
}
