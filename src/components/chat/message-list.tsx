"use client";

import { useEffect, useRef } from "react";
import { MessageItem } from "./message-item";
import type { ChatMessage, Pricing } from "@/lib/types";

export function MessageList({ messages, pricing }: { messages: ChatMessage[]; pricing: Pricing }) {
  const scroller = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  // Follow the stream unless the person scrolled up to read.
  useEffect(() => {
    const el = scroller.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  return (
    <div ref={scroller} onScroll={onScroll} className="scroll-slim min-h-0 flex-1 overflow-y-auto">
      <div role="log" aria-live="polite" aria-label="Conversation" className="mx-auto flex w-full max-w-[44rem] flex-col gap-7 px-4 py-6">
        {messages.map((m) => (
          <MessageItem key={m.id} message={m} pricing={pricing} />
        ))}
      </div>
    </div>
  );
}
