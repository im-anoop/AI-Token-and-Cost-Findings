const STARTERS = [
  "Explain what a token is in two sentences.",
  "Write a 150-word story about a lighthouse keeper.",
  "List ten tips for writing clear commit messages.",
];

export function EmptyState({ onPick, disabled }: { onPick: (text: string) => void; disabled: boolean }) {
  return (
    <div className="mx-auto flex min-h-0 w-full max-w-[44rem] flex-1 flex-col justify-center px-4 py-10">
      <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
        See what every message costs.
      </h2>
      <p className="mt-3 max-w-[34rem] text-pretty text-[15px] leading-7 text-muted-foreground">
        Chat as you normally would. Each reply is priced from the token counts Gemini reports, and the ledger keeps a running total.
        Every request re-sends the whole conversation, so input grows with each turn. Watch it happen.
      </p>

      <ul className="mt-7 flex flex-col gap-2" aria-label="Starter messages">
        {STARTERS.map((text) => (
          <li key={text}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(text)}
              className="w-full rounded-lg border bg-card px-4 py-3 text-left text-[15px] transition-colors hover:bg-accent disabled:opacity-50"
            >
              {text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
