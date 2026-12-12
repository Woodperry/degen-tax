import 'server-only';

const RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const TOKEN_2022_PROGRAM = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';

/** Coins left out of "the bag": stablecoins and SOL itself. */
export const EXCLUDED_MINTS = new Set([
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // USDT
  'So11111111111111111111111111111111111111112', // wrapped SOL
  '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo', // PYUSD
  'USDSwr9ApdHk5bvJKMjzff41FfuX8bSxdKcR81vTwcA', // USDS
]);

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
export function isAddress(s: string) {
  return BASE58.test(s);
}

export type Holding = { mint: string; amount: number };

async function rpc<T = any>(method: string, params: unknown[]): Promise<T> {
  const res = await fetch(RPC_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Solana RPC returned ${res.status}. Try again in a minute.`);
  const json = await res.json();
  if (json.error) throw new Error(`Solana RPC error: ${json.error.message ?? 'unknown'}`);
  return json.result as T;
}

/** Every fungible SPL token (classic and Token-2022) the wallet holds, read from Solana. */
export async function getHoldings(wallet: string): Promise<Holding[]> {
  const byMint = new Map<string, number>();
  for (const programId of [TOKEN_PROGRAM, TOKEN_2022_PROGRAM]) {
    let result: any;
    try {
      result = await rpc<any>('getTokenAccountsByOwner', [wallet, { programId }, { encoding: 'jsonParsed' }]);
    } catch (e) {
      // Classic SPL tokens are required; Token-2022 is a bonus, so a failure there is skipped.
      if (programId === TOKEN_PROGRAM) throw e;
      continue;
    }
    for (const acc of result?.value ?? []) {
      const info = acc.account?.data?.parsed?.info;
      const amt = info?.tokenAmount;
      if (!info?.mint || !amt) continue;
      const ui = Number(amt.uiAmountString ?? amt.uiAmount ?? 0);
      // Skip empty accounts and NFTs (0 decimals, amount 1).
      if (!(ui > 0) || (amt.decimals === 0 && ui <= 1)) continue;
      byMint.set(info.mint, (byMint.get(info.mint) ?? 0) + ui);
    }
  }
  return [...byMint.entries()].map(([mint, amount]) => ({ mint, amount }));
}
