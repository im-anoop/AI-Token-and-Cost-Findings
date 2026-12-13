import { ChatShell } from "@/components/chat/chat-shell";
import { getModelInfo } from "@/lib/config";

// Pricing and model come from server env, so the client never needs NEXT_PUBLIC_ variables.
export const dynamic = "force-dynamic";

export default function Page() {
  return <ChatShell model={getModelInfo()} />;
}
