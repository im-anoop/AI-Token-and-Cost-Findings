"use client";

import { Download, RotateCcw } from "lucide-react";
import { BreakdownTable } from "./breakdown-table";
import { ContextMeter } from "./context-meter";
import { CostBar } from "./cost-bar";
import { CostTotal } from "./cost-total";
import { TurnList } from "./turn-list";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { SessionTotals } from "@/lib/session";
import type { ChatMessage, ModelInfo } from "@/lib/types";

interface LedgerPanelProps {
  messages: ChatMessage[];
  totals: SessionTotals;
  model: ModelInfo;
  history: { tokens: number | null; loading: boolean; error: string | null };
  onRecount: () => void;
  onReset: () => void;
  onExport: () => void;
  busy: boolean;
}

export function LedgerPanel({ messages, totals, model, history, onRecount, onReset, onExport, busy }: LedgerPanelProps) {
  const hasChat = messages.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="scroll-slim min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-6">
        <div className="space-y-4">
          <CostTotal totals={totals} />
          <CostBar cost={totals.cost} />
        </div>

        <BreakdownTable usage={totals.usage} cost={totals.cost} pricing={model.pricing} />

        <Separator />
        <ContextMeter model={model} history={history} onRecount={onRecount} disabled={busy || !hasChat} />

        {hasChat && (
          <>
            <Separator />
            <TurnList messages={messages} pricing={model.pricing} />
          </>
        )}

        {totals.unbilledReplies > 0 && (
          <p className="text-[13px] text-muted-foreground">
            {totals.unbilledReplies} {totals.unbilledReplies === 1 ? "reply was" : "replies were"} stopped before Gemini reported usage, so
            the totals may be slightly low.
          </p>
        )}

        <p className="text-[12px] leading-5 text-muted-foreground">
          Priced for <span className="font-mono">{model.name}</span> from the usage Gemini returns with each reply. Rates are set on the
          server and may differ from your invoice if Google changes pricing.
        </p>
      </div>

      <div className="flex shrink-0 gap-2 border-t bg-background px-5 py-3">
        <Button variant="outline" size="sm" onClick={onExport} disabled={totals.billedReplies === 0} className="flex-1">
          <Download aria-hidden />
          Export CSV
        </Button>
        <Button variant="outline" size="sm" onClick={onReset} disabled={!hasChat} className="flex-1">
          <RotateCcw aria-hidden />
          New chat
        </Button>
      </div>
    </div>
  );
}
