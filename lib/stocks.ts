/** Tokenized stocks on Solana (xStocks), by their CoinGecko coin id. */
export type Stock = { id: string; ticker: string; name: string };

export const STOCKS: Stock[] = [
  { id: 'sp500-xstock', ticker: 'SPYx', name: 'S&P 500' },
  { id: 'nvidia-xstock', ticker: 'NVDAx', name: 'Nvidia' },
  { id: 'tesla-xstock', ticker: 'TSLAx', name: 'Tesla' },
  { id: 'apple-xstock', ticker: 'AAPLx', name: 'Apple' },
  { id: 'nasdaq-xstock', ticker: 'QQQx', name: 'Nasdaq 100' },
  { id: 'alphabet-xstock', ticker: 'GOOGLx', name: 'Google' },
  { id: 'microstrategy-xstock', ticker: 'MSTRx', name: 'MicroStrategy' },
  { id: 'coinbase-xstock', ticker: 'COINx', name: 'Coinbase' },
  { id: 'robinhood-xstock', ticker: 'HOODx', name: 'Robinhood' },
  { id: 'gold-xstock', ticker: 'GLDx', name: 'Gold' },
];

export const DEFAULT_STOCK = STOCKS[0];

export function findStock(id: string | undefined | null): Stock {
  return STOCKS.find((s) => s.id === id || s.ticker.toLowerCase() === String(id ?? '').toLowerCase()) ?? DEFAULT_STOCK;
}

export const PERIODS = [7, 30, 90, 180, 365] as const;
export function parseDays(v: string | undefined | null): number {
  const n = Number(v);
  return (PERIODS as readonly number[]).includes(n) ? n : 30;
}
