"use client";

import { useEffect, useRef } from "react";
import { ArrowUp, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatTokens, formatUSD } from "@/lib/format";
import { inputCostFor } from "@/lib/pricing";
import type { Pricing } from "@/lib/types";
import { FaGithub } from "react-icons/fa";

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  sending: boolean;
  maxChars: number;
  pricing: Pricing;
  /** Exact token count of chat + draft, once Gemini has counted it. */
  draftTotal: { tokens: number | null; loading: boolean };
}

export function Composer({ value, onChange, onSubmit, onStop, sending, maxChars, pricing, draftTotal }: ComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // Grow with the text, up to about 8 lines.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  const tooLong = value.length > maxChars;
  const canSend = value.trim().length > 0 && !tooLong && !sending;

  const hasDraft = value.trim().length > 0;

  let hint: React.ReactNode = (
  <span className="inline-flex items-center gap-1 whitespace-nowrap">
    Enter to send, Shift+Enter for a new line ·
    <a
      href="https://github.com/im-anoop/AI-Token-and-Cost-Findings"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 hover:underline"
    >
      Anoop
      <FaGithub size={14} />
    </a>
  </span>
);
  if (tooLong) {
    hint = <span className="text-destructive">Message is {formatTokens(value.length - maxChars)} characters over the {formatTokens(maxChars)} limit.</span>;
  } else if (hasDraft && draftTotal.tokens !== null) {
    hint = (
      <span>
        Sending this reads <span className="font-mono tabular-nums text-foreground">{formatTokens(draftTotal.tokens)}</span> tokens, at least{" "}
        <span className="font-mono tabular-nums text-foreground">{formatUSD(inputCostFor(draftTotal.tokens, pricing))}</span> before the reply
      </span>
    );
  } else if (hasDraft && draftTotal.loading) {
    hint = "Counting tokens";
  }

  return (
    <div className="shrink-0 px-4 pb-4 pt-2">
      <div className="mx-auto w-full max-w-[44rem]">
        <div className="flex items-end gap-2 rounded-2xl border bg-card p-2 pl-3 shadow-xs focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/25">
          <Textarea
            ref={ref}
            value={value}
            rows={1}
            aria-label="Message"
            placeholder="Type a message..."
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (canSend) onSubmit();
              }
            }}
          />
          {sending ? (
            <Button size="icon" variant="secondary" onClick={onStop} aria-label="Stop generating" className="rounded-xl">
              <Square className="fill-current" aria-hidden />
            </Button>
          ) : (
            <Button size="icon" onClick={onSubmit} disabled={!canSend} aria-label="Send message" className="rounded-xl">
              <ArrowUp aria-hidden />
            </Button>
          )}
        </div>
        <p className="mt-2 min-h-5 px-1 text-xs text-muted-foreground" aria-live="polite">
          {hint}
        </p>
      </div>
    </div>
  );
}
