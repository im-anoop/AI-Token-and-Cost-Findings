import "server-only";
import { NextResponse } from "next/server";
import { serverConfig } from "./config";
import { messagesBodySchema, type MessagesBody } from "./schemas";
import { checkRateLimit, clientKey } from "./rate-limit";

export function jsonError(status: number, message: string, headers?: HeadersInit) {
  return NextResponse.json({ error: message }, { status, headers });
}

/**
 * Shared request validation for the chat and count endpoints:
 * rate limit, schema, size caps, and (for chat) "last turn must be the user's".
 */
export async function parseChatRequest(
  req: Request,
  scope: "chat" | "count",
): Promise<{ ok: true; body: MessagesBody } | { ok: false; response: NextResponse }> {
  const limit = checkRateLimit(`${scope}:${clientKey(req)}`, serverConfig.rateLimitPerMinute * (scope === "count" ? 6 : 1));
  if (!limit.ok) {
    return {
      ok: false,
      response: jsonError(429, "Too many requests. Please slow down.", {
        "Retry-After": String(limit.retryAfter),
      }),
    };
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return { ok: false, response: jsonError(400, "Request body must be valid JSON.") };
  }

  const parsed = messagesBodySchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, response: jsonError(400, "Invalid request. Send a non-empty list of messages.") };
  }

  const { messages } = parsed.data;
  if (scope === "chat" && messages[messages.length - 1].role !== "user") {
    return { ok: false, response: jsonError(400, "The last message must come from the user.") };
  }

  if (messages.some((m) => m.text.length > serverConfig.maxMessageChars)) {
    return {
      ok: false,
      response: jsonError(413, `A single message can be at most ${serverConfig.maxMessageChars.toLocaleString("en-US")} characters.`),
    };
  }

  const totalChars = messages.reduce((sum, m) => sum + m.text.length, 0);
  if (totalChars > serverConfig.maxChatChars) {
    return {
      ok: false,
      response: jsonError(413, "This chat is too long to continue. Start a new chat to keep costs predictable."),
    };
  }

  return { ok: true, body: parsed.data };
}
