const intFormat = new Intl.NumberFormat("en-US");

export function formatTokens(n: number): string {
  return intFormat.format(Math.round(n));
}

/** Compact form for tight spaces: 1,240 -> 1.2k */
export function formatTokensCompact(n: number): string {
  if (n < 10_000) return intFormat.format(Math.round(n));
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
}

/**
 * Chat costs are tiny, so precision adapts to magnitude instead of
 * rounding everything to $0.00.
 */
export function formatUSD(value: number): string {
  if (value === 0) return "$0.00";
  const abs = Math.abs(value);
  const digits = abs < 0.01 ? 6 : abs < 1 ? 4 : 2;
  return `$${value.toFixed(digits)}`;
}

export function formatPercent(fraction: number): string {
  const pct = fraction * 100;
  if (pct > 0 && pct < 0.01) return "<0.01%";
  return `${pct.toFixed(pct < 1 ? 2 : 1)}%`;
}

export function formatRate(perMillion: number): string {
  return `$${perMillion.toFixed(perMillion < 1 ? 2 : 2)} / 1M`;
}
