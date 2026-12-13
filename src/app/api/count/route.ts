import { serverConfig } from "@/lib/config";
import { describeError, getClient, toContents } from "@/lib/gemini";
import { jsonError, parseChatRequest } from "@/lib/guard";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

/** Counts the tokens of a full conversation using Gemini's countTokens (no generation, no charge). */
export async function POST(req: Request) {
  const checked = await parseChatRequest(req, "count");
  if (!checked.ok) return checked.response;

  try {
    const ai = getClient();
    const result = await ai.models.countTokens({
      model: serverConfig.model,
      contents: toContents(checked.body.messages),
    });
    return NextResponse.json(
      { totalTokens: result.totalTokens ?? 0 },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    const { status, message } = describeError(err);
    return jsonError(status, message);
  }
}
