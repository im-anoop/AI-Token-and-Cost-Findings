"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { countTokens } from "@/lib/api-client";
import { toWire } from "@/lib/session";
import type { ChatMessage } from "@/lib/types";

interface CountState {
  tokens: number | null;
  loading: boolean;
  error: string | null;
}

const INITIAL: CountState = { tokens: null, loading: false, error: null };

/**
 * Exact size of the conversation as the model sees it (Gemini countTokens),
 * plus the size once the current draft is added. Both are free calls.
 */
export function useTokenCount(messages: ChatMessage[], draft: string, paused: boolean) {
  const [history, setHistory] = useState<CountState>(INITIAL);
  const [withDraft, setWithDraft] = useState<CountState>(INITIAL);
  const historyAbort = useRef<AbortController | null>(null);

  const wire = useMemo(() => toWire(messages), [messages]);
  const historyKey = useMemo(() => JSON.stringify(wire), [wire]);

  const runHistory = useCallback(async () => {
    historyAbort.current?.abort();
    if (wire.length === 0) {
      setHistory({ tokens: 0, loading: false, error: null });
      return;
    }
    const controller = new AbortController();
    historyAbort.current = controller;
    setHistory((s) => ({ ...s, loading: true, error: null }));
    try {
      const tokens = await countTokens(wire, controller.signal);
      setHistory({ tokens, loading: false, error: null });
    } catch (err) {
      if (controller.signal.aborted) return;
      setHistory((s) => ({ ...s, loading: false, error: err instanceof Error ? err.message : "Could not count tokens." }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyKey]);

  // Recount the whole chat whenever a turn settles.
  useEffect(() => {
    if (paused) return;
    void runHistory();
    return () => historyAbort.current?.abort();
  }, [runHistory, paused]);

  // Debounced count for history + what the user is typing.
  const trimmed = draft.trim();
  useEffect(() => {
    if (!trimmed || paused) {
      setWithDraft(INITIAL);
      return;
    }
    const controller = new AbortController();
    setWithDraft((s) => ({ ...s, loading: true, error: null }));
    const timer = setTimeout(async () => {
      try {
        const tokens = await countTokens([...wire, { role: "user", text: trimmed }], controller.signal);
        setWithDraft({ tokens, loading: false, error: null });
      } catch (err) {
        if (controller.signal.aborted) return;
        setWithDraft({ tokens: null, loading: false, error: err instanceof Error ? err.message : "Could not count tokens." });
      }
    }, 600);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, wire, paused]);

  return { history, withDraft, refresh: runHistory };
}
