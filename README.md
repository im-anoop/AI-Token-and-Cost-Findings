# Token Ledger

A chat that shows exactly what the current conversation costs. Every reply is priced from the
token counts Gemini reports, and a live ledger keeps the running total.

Model: `gemini-3.5-flash-lite` · Next.js 16 · Tailwind CSS 4 · shadcn/ui · Vercel

## What it shows

- **Session cost**: total dollars and tokens billed, split into input, cached input, output and thinking.
- **Per-reply receipt**: tokens and cost under every model message.
- **Chat size now**: the exact token count of the whole conversation (Gemini `countTokens`), its share of the
  context window, and what the next message will cost in input alone.
- **Draft counter**: as you type, the token count of chat + draft.
- **Cost per reply**: shows how cost climbs because each request re-sends the full history.
- **Export CSV** and **New chat**.

## Run locally

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY
npm run dev
```

Get a key at https://aistudio.google.com/apikey.

## Deploy to Vercel

1. Push this folder to a Git repository.
2. In Vercel: **Add New → Project**, import the repo (framework is detected as Next.js).
3. Under **Environment Variables**, add `GEMINI_API_KEY` (and any optional values from `.env.example`).
4. Deploy.

Or with the CLI: `npm i -g vercel && vercel --prod`, then `vercel env add GEMINI_API_KEY`.

The API key is read only in server routes. It is never sent to the browser.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | none (required) | Gemini API key |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Model id |
| `PRICE_INPUT_PER_M` | `0.30` | USD per 1M fresh input tokens |
| `PRICE_CACHED_INPUT_PER_M` | `0.03` | USD per 1M cached input tokens |
| `PRICE_OUTPUT_PER_M` | `2.50` | USD per 1M output and thinking tokens |
| `MAX_CONTEXT_TOKENS` | `1048576` | Context window shown in the meter |
| `MAX_CHAT_CHARS` | `200000` | Reject requests when the whole chat exceeds this |
| `MAX_MESSAGE_CHARS` | `20000` | Per-message limit |
| `RATE_LIMIT_PER_MINUTE` | `20` | Chat requests per IP per minute |

**Check the prices.** The defaults match the public rates found when this was built, but Google can
change pricing. Compare with https://ai.google.dev/gemini-api/docs/pricing before relying on the dollar
figures. Costs are an estimate from reported usage, not your invoice. Batch discounts, free-tier quota
and tool fees are not modelled.

## How cost is calculated

Gemini reports `promptTokenCount` (includes cached tokens), `cachedContentTokenCount`,
`candidatesTokenCount` and `thoughtsTokenCount`.

```
input    = (prompt - cached) x input rate
cached   = cached x cached rate
output   = candidates x output rate
thinking = thoughts x output rate
```

## Structure

```
src/
  app/
    api/chat/route.ts      Streams replies (NDJSON) with usage
    api/count/route.ts     Exact token count for a conversation
    layout.tsx, page.tsx, globals.css
  components/
    chat/                  chat-shell, header, message-list, message-item,
                           usage-line, composer, empty-state, markdown
    ledger/                ledger-panel, cost-total, cost-bar, breakdown-table,
                           context-meter, turn-list
    ui/                    shadcn/ui primitives (button, card, badge, textarea,
                           progress, separator, tooltip)
  hooks/                   use-chat-session, use-token-count
  lib/                     config, gemini, guard, pricing, format, session,
                           schemas, rate-limit, api-client, export, types
```

## Production notes

- Requests are validated with zod and capped by message and chat size.
- `lib/rate-limit.ts` is in-memory, so each serverless instance counts separately. For hard limits,
  replace it with Upstash Ratelimit or Vercel KV.
- Conversation text is never stored or logged. It lives in the browser tab and is lost on refresh.
- Security headers are set in `next.config.ts`.
- Add shadcn components later with `npx shadcn@latest add <name>`; `components.json` is included.
