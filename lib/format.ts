export function usd(n: number, opts: { sign?: boolean } = {}): string {
  const abs = Math.abs(n);
  let s: string;
  if (abs >= 1e6) s = `$${(abs / 1e6).toFixed(2)}M`;
  else if (abs >= 1e4) s = `$${Math.round(abs).toLocaleString('en-US')}`;
  else if (abs >= 1) s = `$${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  else s = `$${abs.toFixed(2)}`;
  if (n < 0) return `-${s}`;
  return opts.sign ? `+${s}` : s;
}

export function pct(n: number): string {
  const s = `${Math.abs(n) >= 100 ? Math.round(n) : n.toFixed(1)}%`;
  return n > 0 ? `+${s}` : s;
}

export function price(n: number): string {
  if (n >= 1) return `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  if (n >= 0.0001) return `$${n.toPrecision(3)}`;
  return `$${n.toExponential(2)}`;
}

export function date(ts: number): string {
  return new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function shortAddr(a: string) {
  return `${a.slice(0, 4)}…${a.slice(-4)}`;
}

/** Win, loss or even. "Even" means the gap is under 0.5% of what went in (or under a cent), so small bags are judged fairly. */
export function toneOf(degenTax: number, putIn: number): 'loss' | 'win' | 'even' {
  const even = Math.max(0.01, Math.abs(putIn) * 0.005);
  if (Math.abs(degenTax) < even) return 'even';
  return degenTax > 0 ? 'loss' : 'win';
}

/** The headline verdict, used on the page, the share card and the tweet. */
export function verdict(degenTax: number, ticker: string, putIn: number): { title: string; tone: 'loss' | 'win' | 'even' } {
  const tone = toneOf(degenTax, putIn);
  if (tone === 'even') return { title: `Dead even with ${ticker}.`, tone };
  if (tone === 'loss') return { title: `Degen Tax paid: ${usd(degenTax)}`, tone };
  return { title: `You beat ${ticker} by ${usd(-degenTax)}`, tone };
}
