"use client";

import { ChevronDown, ReceiptText } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { formatTokensCompact, formatUSD } from "@/lib/format";
import { cn } from "@/lib/utils";

interface HeaderProps {
  modelName: string;
  totalCost: number;
  totalTokens: number;
  ledgerOpen: boolean;
  onToggleLedger: () => void;
}

export function Header({ modelName, totalCost, totalTokens, ledgerOpen, onToggleLedger }: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-background px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground" aria-hidden>
          <ReceiptText className="size-4" />
        </span>
        <h1 className="text-[15px] font-semibold tracking-tight">Token & Cost</h1>
        <Badge variant="outline" className="hidden font-mono text-[11px] sm:inline-flex">
          {modelName}
        </Badge>
      </div>

      <div className="ml-auto flex items-center gap-1">
        {/* Mobile only: the ledger lives in a drawer, so keep the running total in reach. */}
        <button
          type="button"
          onClick={onToggleLedger}
          aria-expanded={ledgerOpen}
          aria-controls="ledger-panel"
          className="flex h-8 items-center gap-2 rounded-md border bg-card px-2.5 text-[13px] hover:bg-accent lg:hidden"
        >
          <span className="font-mono tabular-nums">{formatUSD(totalCost)}</span>
          <span className="text-muted-foreground">{formatTokensCompact(totalTokens)} tok</span>
          <ChevronDown className={cn("size-4 transition-transform", ledgerOpen && "rotate-180")} aria-hidden />
        </button>
        <ThemeToggle />
      </div>
    </header>
  );
}
