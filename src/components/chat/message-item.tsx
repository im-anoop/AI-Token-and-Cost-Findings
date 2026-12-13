import { Markdown } from "./markdown";
import { UsageLine } from "./usage-line";
import { cn } from "@/lib/utils";
import type { ChatMessage, Pricing } from "@/lib/types";

export function MessageItem({ message, pricing }: { message: ChatMessage; pricing: Pricing }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] leading-6 text-primary-foreground">
          {message.text}
        </div>
      </div>
    );
  }

  const streaming = message.status === "streaming";

  return (
    <article className="max-w-full">
      {message.text ? (
        <div className={cn(streaming && "streaming-caret")}>
          <Markdown>{message.text}</Markdown>
        </div>
      ) : (
        <p className="streaming-caret text-sm text-muted-foreground">Waiting for the first token</p>
      )}

      {message.usage ? (
        <UsageLine usage={message.usage} pricing={pricing} />
      ) : message.status === "stopped" ? (
        <p className="mt-3 text-xs text-muted-foreground">Stopped early. Gemini did not report usage for this reply, so it is not in the totals.</p>
      ) : null}
    </article>
  );
}
