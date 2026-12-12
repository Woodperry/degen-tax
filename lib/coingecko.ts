import 'server-only';

/*
 * CoinGecko API client. The key comes from the COINGECKO_API_KEY environment variable
 * (set in Vercel), never from the code.
 */

const BASE = (process.env.COINGECKO_API_BASE || 'https://pro-api.coingecko.com/api/v3').replace(/\/$/, '');
const NETWORK = 'solana';

async function cg<T = any>(path: string, revalidate = 300): Promise<T | null> {
  const key = process.env.COINGECKO_API_KEY;
  if (!key) throw new Error('COINGECKO_API_KEY is not set. Add it in Vercel -> Settings -> Environment Variables.');
  const headerName = BASE.includes('pro-api') ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key';
  const res = await fetch(`${BASE}${path}`, {
    headers: { [headerName]: key, accept: 'application/json' },
    next: { revalidate },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`CoinGecko ${res.status} on ${path.split('?')[0]}: ${body.slice(0, 160)}`);
  }
  return (await res.json()) as T;
}

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export type TokenInfo = {
  address: string;
  symbol: string;
  name: string;
  imageUrl: string | null;
  priceUsd: number | null;
  topPool: string | null;
};

/** Current price, name, logo and most liquid pool for up to 30 Solana tokens per call. */
export async function getTokens(addresses: string[]): Promise<Record<string, TokenInfo>> {
  const out: Record<string, TokenInfo> = {};
  const unique = Array.from(new Set(addresses)).filter(Boolean);
  for (let i = 0; i < unique.length; i += 30) {
    const chunk = unique.slice(i, i + 30);
    const json = await cg<any>(`/onchain/networks/${NETWORK}/tokens/multi/${chunk.join(',')}?include=top_pools`, 120);
    for (const t of json?.data ?? []) {
      const a = t.attributes ?? {};
      const poolId: string | undefined = t.relationships?.top_pools?.data?.[0]?.id;
      const image = a.image_url && !String(a.image_url).includes('missing') ? a.image_url : null;
      out[a.address] = {
        address: a.address,
        symbol: String(a.symbol ?? '???').toUpperCase(),
        name: a.name ?? '',
        imageUrl: image,
        priceUsd: num(a.price_usd),
        topPool: poolId ? poolId.replace(`${NETWORK}_`, '') : null,
      };
    }
  }
  return out;
}

/**
 * Daily closing prices of `token` in `pool`, oldest first, as [unixSeconds, priceUsd].
 * `token` is passed so the price is right whether the token is the pool's base or quote side.
 */
export async function getDailyPrices(pool: string, token: string, days: number): Promise<[number, number][]> {
  const limit = Math.min(1000, days + 2);
  const json = await cg<any>(
    `/onchain/networks/${NETWORK}/pools/${pool}/ohlcv/day?aggregate=1&limit=${limit}&currency=usd&token=${token}`,
    3600,
  );
  const list: any[] = json?.data?.attributes?.ohlcv_list ?? [];
  return list
    .map((c) => [Number(c[0]), Number(c[4])] as [number, number])
    .filter(([t, p]) => Number.isFinite(t) && Number.isFinite(p) && p > 0)
    .sort((a, b) => a[0] - b[0]);
}

/** Daily USD prices of a CoinGecko-listed coin (used for the xStocks), oldest first, [unixSeconds, price]. */
export async function getCoinHistory(coinId: string, days: number): Promise<[number, number][]> {
  const json = await cg<any>(`/coins/${coinId}/market_chart?vs_currency=usd&days=${days + 1}&interval=daily`, 3600);
  const list: any[] = json?.prices ?? [];
  return list
    .map((p) => [Math.floor(Number(p[0]) / 1000), Number(p[1])] as [number, number])
    .filter(([t, p]) => Number.isFinite(t) && Number.isFinite(p) && p > 0)
    .sort((a, b) => a[0] - b[0]);
}

/** Price at or just after `ts` (first candle on/after it); falls back to the earliest one. */
export function priceAt(series: [number, number][], ts: number): { ts: number; price: number } | null {
  if (!series.length) return null;
  for (const [t, p] of series) if (t >= ts - 43200) return { ts: t, price: p };
  return null;
}

export function geckoTerminalUrl(pool: string) {
  return `https://www.geckoterminal.com/${NETWORK}/pools/${pool}`;
}

export type StockMarket = { id: string; image: string | null; price: number | null; change30d: number | null };

/** Live price, logo and 30-day change for the xStocks shown on the home page. */
export async function getStockMarkets(ids: string[]): Promise<Record<string, StockMarket>> {
  const json = await cg<any[]>(`/coins/markets?vs_currency=usd&ids=${ids.join(',')}&price_change_percentage=30d`, 900);
  const out: Record<string, StockMarket> = {};
  for (const c of json ?? []) {
    out[c.id] = {
      id: c.id,
      image: c.image ?? null,
      price: num(c.current_price),
      change30d: num(c.price_change_percentage_30d_in_currency),
    };
  }
  return out;
}
