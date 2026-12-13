import { serverConfig } from "@/lib/config";
import { describeError, getClient, toContents, toUsage } from "@/lib/gemini";
import { jsonError, parseChatRequest } from "@/lib/guard";
import type { StreamEvent, Usage } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  const checked = await parseChatRequest(req, "chat");
  if (!checked.ok) return checked.response;

  let ai;
  try {
    ai = getClient();
  } catch (err) {
    const { status, message } = describeError(err);
    return jsonError(status, message);
  }

  const encoder = new TextEncoder();
  const send = (controller: ReadableStreamDefaultController<Uint8Array>, event: StreamEvent) =>
    controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let lastUsage: Usage | null = null;
      try {
        const response = await ai.models.generateContentStream({
          model: serverConfig.model,
          contents: toContents(checked.body.messages),
          config: { abortSignal: req.signal },
        });

        for await (const chunk of response) {
          const text = chunk.text;
          if (text) send(controller, { type: "text", text });

          // Usage is cumulative; keep the latest and send it once at the end.
          const usage = toUsage(chunk.usageMetadata);
          if (usage) lastUsage = usage;
        }

        if (lastUsage) send(controller, { type: "usage", usage: lastUsage });
      } catch (err) {
        if (!req.signal.aborted) {
          send(controller, { type: "error", message: describeError(err).message });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
