import 'server-only';
import { getCoinHistory, getDailyPrices, getTokens, priceAt, type TokenInfo } from './coingecko';
import { EXCLUDED_MINTS, getHoldings } from './solana';
import { findStock, type Stock } from './stocks';

const DAY = 86400;
const MAX_TOKENS = 12;

export type Row = {
  mint: string;
  symbol: string;
  name: string;
  imageUrl: string | null;
  pool: string | null;
  amount: number;
  startTs: number; // when the comparison starts for this token (later than the period start if the token is younger)
  priceThen: number;
  priceNow: number;
  valueThen: number; // what the bag was worth at startTs
  valueNow: number; // what it's worth today
  ifStock: number; // what valueThen would be worth today in the stock
  bornLate: boolean; // token didn't exist for the whole period
};

export type Result = {
  stock: Stock;
  days: number;
  periodStart: number;
  stockThen: number;
  stockNow: number;
  stockChangePct: number;
  rows: Row[];
  skipped: { symbol: string; reason: string }[];
  totals: { valueThen: number; valueNow: number; ifStock: number; degenTax: number; bagChangePct: number };
};

function isXStock(t: TokenInfo) {
  return /xstock/i.test(t.name);
}

async function stockSeries(stock: Stock, days: number) {
  const series = await getCoinHistory(stock.id, days);
  if (series.length < 2) throw new Error(`CoinGecko has no price history for ${stock.ticker} right now.`);
  return series;
}

async function buildRow(
  t: TokenInfo,
  amount: number,
  periodStart: number,
  series: [number, number][],
): Promise<Row | { skip: string }> {
  if (!t.topPool) return { skip: 'no trading pool on CoinGecko' };
  if (t.priceUsd === null) return { skip: 'no current price' };
  const prices = await getDailyPrices(t.topPool, t.address, Math.ceil((Date.now() / 1000 - periodStart) / DAY));
  const then = priceAt(prices, periodStart);
  if (!then) return { skip: 'no price history' };
  const stockThen = priceAt(series, then.ts);
  const stockNow = series[series.length - 1][1];
  if (!stockThen) return { skip: 'no stock price for that date' };
  const valueThen = amount * then.price;
  return {
    mint: t.address,
    symbol: t.symbol,
    name: t.name,
    imageUrl: t.imageUrl,
    pool: t.topPool,
    amount,
    startTs: then.ts,
    priceThen: then.price,
    priceNow: t.priceUsd,
    valueThen,
    valueNow: amount * t.priceUsd,
    ifStock: valueThen * (stockNow / stockThen.price),
    bornLate: then.ts > periodStart + 2 * DAY,
  };
}

function summarize(stock: Stock, days: number, periodStart: number, series: [number, number][], rows: Row[], skipped: Result['skipped']): Result {
  const valueThen = rows.reduce((s, r) => s + r.valueThen, 0);
  const valueNow = rows.reduce((s, r) => s + r.valueNow, 0);
  const ifStock = rows.reduce((s, r) => s + r.ifStock, 0);
  const stockThen = priceAt(series, periodStart)?.price ?? series[0][1];
  const stockNow = series[series.length - 1][1];
  return {
    stock,
    days,
    periodStart,
    stockThen,
    stockNow,
    stockChangePct: (stockNow / stockThen - 1) * 100,
    rows: rows.sort((a, b) => b.ifStock - b.valueNow - (a.ifStock - a.valueNow)),
    skipped,
    totals: {
      valueThen,
      valueNow,
      ifStock,
      degenTax: ifStock - valueNow,
      bagChangePct: valueThen > 0 ? (valueNow / valueThen - 1) * 100 : 0,
    },
  };
}

/** A wallet's long-tail bag, held for `days`, against the same money in a tokenized stock. */
export async function compareWallet(wallet: string, days: number, stockId?: string): Promise<Result> {
  const stock = findStock(stockId);
  const periodStart = Math.floor(Date.now() / 1000) - days * DAY;

  const [holdings, series] = await Promise.all([getHoldings(wallet), stockSeries(stock, days)]);
  const candidates = holdings.filter((h) => !EXCLUDED_MINTS.has(h.mint)).slice(0, 150);
  const info = candidates.length ? await getTokens(candidates.map((h) => h.mint)) : {};

  const priced = candidates
    .map((h) => ({ h, t: info[h.mint] }))
    .filter(({ t }) => t && !isXStock(t) && t.priceUsd !== null)
    .map(({ h, t }) => ({ h, t: t!, value: h.amount * (t!.priceUsd ?? 0) }))
    .filter((x) => x.value >= 1)
    .sort((a, b) => b.value - a.value)
    .slice(0, MAX_TOKENS);

  const skipped: Result['skipped'] = [];
  const built = await Promise.all(priced.map(({ h, t }) => buildRow(t, h.amount, periodStart, series).catch((e) => ({ skip: (e as Error).message }))));
  const rows: Row[] = [];
  built.forEach((b, i) => {
    if ('skip' in b) skipped.push({ symbol: priced[i].t.symbol, reason: b.skip });
    else rows.push(b);
  });
  return summarize(stock, days, periodStart, series, rows, skipped);
}

/** "What if I'd put $usd into this token `days` ago?" against the same in a tokenized stock. */
export async function compareToken(mint: string, usd: number, days: number, stockId?: string): Promise<Result> {
  const stock = findStock(stockId);
  const periodStart = Math.floor(Date.now() / 1000) - days * DAY;
  const [info, series] = await Promise.all([getTokens([mint]), stockSeries(stock, days)]);
  const t = info[mint];
  if (!t) throw new Error('CoinGecko does not list that token on Solana.');
  if (!t.topPool || t.priceUsd === null) throw new Error(`${t.symbol} has no trading pool or price on CoinGecko.`);
  const prices = await getDailyPrices(t.topPool, mint, days);
  const then = priceAt(prices, periodStart);
  if (!then) throw new Error(`CoinGecko has no price history for ${t.symbol}.`);
  const row = await buildRow(t, usd / then.price, periodStart, series);
  if ('skip' in row) throw new Error(`${t.symbol}: ${row.skip}`);
  return summarize(stock, days, periodStart, series, [row], []);
}
