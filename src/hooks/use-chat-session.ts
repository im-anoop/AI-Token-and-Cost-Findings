"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { ApiError, streamChat } from "@/lib/api-client";
import { newId, summarizeSession, toWire } from "@/lib/session";
import type { ChatMessage, Pricing } from "@/lib/types";

export function useChatSession(pricing: Pricing) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  messagesRef.current = messages;

  const totals = useMemo(() => summarizeSession(messages, pricing), [messages, pricing]);

  const patchMessage = useCallback((id: string, patch: (m: ChatMessage) => ChatMessage) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? patch(m) : m)));
  }, []);

  /** Returns false when the request failed before any reply, so the caller can restore the draft. */
  const send = useCallback(
    async (text: string): Promise<boolean> => {
      const trimmed = text.trim();
      if (!trimmed || abortRef.current) return false;

      setError(null);
      const userMsg: ChatMessage = { id: newId(), role: "user", text: trimmed, status: "done" };
      const replyId = newId();
      const reply: ChatMessage = { id: replyId, role: "model", text: "", status: "streaming" };
      const history = [...toWire(messagesRef.current), { role: "user" as const, text: trimmed }];

      setMessages((prev) => [...prev, userMsg, reply]);
      setSending(true);
      const controller = new AbortController();
      abortRef.current = controller;

      let received = false;
      try {
        for await (const event of streamChat(history, controller.signal)) {
          if (event.type === "text") {
            received = true;
            patchMessage(replyId, (m) => ({ ...m, text: m.text + event.text }));
          } else if (event.type === "usage") {
            patchMessage(replyId, (m) => ({ ...m, usage: event.usage }));
          } else if (event.type === "error") {
            throw new ApiError(event.message);
          }
        }
        patchMessage(replyId, (m) => ({ ...m, status: "done" }));
        return true;
      } catch (err) {
        if (controller.signal.aborted) {
          // User pressed stop: keep whatever arrived.
          if (received) {
            patchMessage(replyId, (m) => ({ ...m, status: "stopped" }));
            return true;
          }
          setMessages((prev) => prev.filter((m) => m.id !== replyId && m.id !== userMsg.id));
          return false;
        }
        setError(err instanceof ApiError ? err.message : "Something went wrong. Check your connection and try again.");
        if (received) {
          patchMessage(replyId, (m) => ({ ...m, status: "stopped" }));
          return true;
        }
        setMessages((prev) => prev.filter((m) => m.id !== replyId && m.id !== userMsg.id));
        return false;
      } finally {
        abortRef.current = null;
        setSending(false);
      }
    },
    [patchMessage],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
  }, []);

  const dismissError = useCallback(() => setError(null), []);

  return { messages, sending, error, totals, send, stop, reset, dismissError };
}
