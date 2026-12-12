import type { Result } from './compare';
import { verdict } from './format';

/** Query string for /api/card, built from a result. */
export function cardQuery(r: Result, subject: string): string {
  const v = verdict(r.totals.degenTax, r.stock.ticker, r.totals.valueThen);
  const p = new URLSearchParams({
    title: v.title,
    tone: v.tone,
    then: r.totals.valueThen.toFixed(2),
    now: r.totals.valueNow.toFixed(2),
    stk: r.totals.ifStock.toFixed(2),
    ticker: r.stock.ticker,
    days: String(r.days),
    subj: subject,
  });
  return `/api/card?${p.toString()}`;
}
