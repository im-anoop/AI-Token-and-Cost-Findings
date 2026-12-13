"use client";

import { useCallback, useState } from "react";
import { X } from "lucide-react";
import { Composer } from "./composer";
import { EmptyState } from "./empty-state";
import { Header } from "./header";
import { MessageList } from "./message-list";
import { LedgerPanel } from "@/components/ledger/ledger-panel";
import { useChatSession } from "@/hooks/use-chat-session";
import { useTokenCount } from "@/hooks/use-token-count";
import { buildLedgerCsv, downloadText } from "@/lib/export";
import { cn } from "@/lib/utils";
import type { ModelInfo } from "@/lib/types";

export function ChatShell({ model }: { model: ModelInfo }) {
  const { pricing } = model;
  const session = useChatSession(pricing);
  const [draft, setDraft] = useState("");
  const [ledgerOpen, setLedgerOpen] = useState(false);

  const count = useTokenCount(session.messages, draft, session.sending);

  const submit = useCallback(
    async (text: string) => {
      setDraft("");
      const ok = await session.send(text);
      if (!ok) setDraft((current) => current || text);
    },
    [session],
  );

  const exportCsv = useCallback(() => {
    downloadText("token-ledger.csv", buildLedgerCsv(session.messages, pricing));
  }, [session.messages, pricing]);

  const empty = session.messages.length === 0;

  return (
    <div className="flex h-dvh flex-col">
      <Header
        modelName={model.name}
        totalCost={session.totals.cost.total}
        totalTokens={session.totals.usage.totalTokens}
        ledgerOpen={ledgerOpen}
        onToggleLedger={() => setLedgerOpen((v) => !v)}
      />

      <div className="relative flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          {empty ? (
            <EmptyState onPick={submit} disabled={session.sending} />
          ) : (
            <MessageList messages={session.messages} pricing={pricing} />
          )}

          {session.error && (
            <div role="alert" className="mx-auto mb-1 flex w-full max-w-[44rem] items-start gap-3 px-4">
              <p className="flex-1 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-[13px] text-destructive">
                {session.error}
              </p>
              <button
                type="button"
                onClick={session.dismissError}
                aria-label="Dismiss error"
                className="mt-1.5 rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          )}

          <Composer
            value={draft}
            onChange={setDraft}
            onSubmit={() => void submit(draft)}
            onStop={session.stop}
            sending={session.sending}
            maxChars={model.maxMessageChars}
            pricing={pricing}
            draftTotal={count.withDraft}
          />
        </main>

        <aside
          id="ledger-panel"
          aria-label="Cost ledger"
          className={cn(
            "z-20 min-h-0 w-full flex-col border-l bg-background lg:static lg:flex lg:w-[24rem] lg:shrink-0",
            ledgerOpen ? "absolute inset-0 flex" : "hidden",
          )}
        >
          <LedgerPanel
            messages={session.messages}
            totals={session.totals}
            model={model}
            history={count.history}
            onRecount={count.refresh}
            onReset={() => {
              session.reset();
              setLedgerOpen(false);
            }}
            onExport={exportCsv}
            busy={session.sending}
          />
        </aside>
      </div>
    </div>
  );
}
