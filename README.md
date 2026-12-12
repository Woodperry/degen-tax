# DEGEN TAX

**What did your Solana bag cost you? Your memecoins vs. the same money in tokenized stocks.**

Paste any Solana wallet (or connect Phantom / Solflare). The app reads every long-tail token in it from Solana, prices each coin's history with CoinGecko, and shows what the same dollars would be worth today in an xStock on Solana: Nvidia, Tesla, Apple, the S&P 500 and more. The gap is your **Degen Tax**. Then it gives you a card to post on X.

> *Wallet 7xKX…w9Qp · last 90 days · vs NVDAx*
> **Degen Tax paid: $575**
> Put in $400 · Coins today $37 · In NVDAx instead $612

Built for **Long Tail**, the Solana hackathon by CoinGecko API × Superteam (1–15 December 2026), by [@Theendin_](https://x.com/Theendin_). **Track: Consumer Apps.**

- **Live app:** https://degentask.vercel.app
- **Backup mirror** (for networks that block Vercel, e.g. some Nigerian ISPs): https://degen-tax.netlify.app
- **Demo video:** _link coming_

### Built during the hackathon

DEGEN TAX is a new project, written from scratch on 12 December 2026 inside the build window. It is not based on a Builder Kit recipe or template: the wallet reader, the CoinGecko pricing pipeline, the bag-vs-xStock comparison, the result page and the share-card generator are all original to this repo.

## Screenshots

Taken from the live app on mobile.

| Real result (live wallet) | Home | Live xStocks ticker | Stocks priced by CoinGecko |
|---|---|---|---|
| <img src="docs/real-result.jpg" width="200"> | <img src="docs/home.jpg" width="200"> | <img src="docs/sample-bill-and-ticker.jpg" width="200"> | <img src="docs/live-xstocks.jpg" width="200"> |

The sample bill on the home page is labelled "made-up numbers"; every other figure is live data.

## Two ways to use it

- **My wallet:** every fungible token in the wallet worth $1+ (top 12 by value), held for 7 days to 1 year, vs. the stock you pick.
- **One coin:** "What if I'd put $500 into this token 90 days ago instead of SPYx?"

Every result page has its own link and share card, so you can switch period (7D / 30D / 90D / 180D / 1Y) or stock (SPYx, NVDAx, TSLAx, AAPLx, QQQx, GOOGLx, MSTRx, COINx, HOODx, GLDx) with one tap.

## How CoinGecko API is used

| Step | Endpoint | Used for |
|---|---|---|
| Price the bag | `GET /onchain/networks/solana/tokens/multi/{addresses}?include=top_pools` | Current price, name, logo and most liquid pool for up to 30 tokens per call |
| Price history | `GET /onchain/networks/solana/pools/{pool}/ohlcv/day?token={mint}` | Each coin's daily close on the start date (or its first trading day, if it's younger) |
| The stock side | `GET /coins/{xstock-id}/market_chart?vs_currency=usd&interval=daily` | Daily prices of the xStock you compare against |
| Live stock list | `GET /coins/markets?ids=…&price_change_percentage=30d` | Prices, logos and 30-day change for the xStocks on the home page and ticker |

This is the long tail in both directions: tiny Solana memecoins on one side, tokenized blue-chip stocks on the other, from one data source.

## How Solana is used

| What | How | Where |
|---|---|---|
| Reading the wallet | `getTokenAccountsByOwner` on both the SPL Token and Token-2022 programs, parsed balances, NFTs and empty accounts skipped, with RPC fallbacks | `lib/solana.ts` |
| Connect wallet | Optional Phantom / Solflare connect to fill in your address. Read-only: nothing is signed | `components/StartForm.tsx` |
| The benchmark | The stocks are xStocks, SPL tokens on Solana backed 1:1 by real shares | `lib/stocks.ts` |

## How the math works

For each coin: `amount held today × price on the start date` = what you "put in". The stock side puts that same dollar amount into the xStock on the same day and marks it to today's price. **Degen Tax = stock value − coin value.** If it's negative, you beat Wall Street and the card says so.

## Honest limits

- It assumes you held **today's amounts** for the whole period. It doesn't know when you actually bought or sold.
- Stablecoins and SOL are left out, because they aren't "the bag". xStocks you already hold are left out too.
- Coins with no CoinGecko pool or price history are skipped and listed under the table.
- Not financial advice. It's a mirror, not a recommendation.

## Run it yourself

```
npm install
cp .env.example .env.local   # add your CoinGecko API key
npm run dev
```

On Vercel or Netlify, add `COINGECKO_API_KEY` (and optionally `SOLANA_RPC_URL`, `NEXT_PUBLIC_SITE_URL`) as environment variables. `SOLANA_RPC_URL` is optional: without it the app falls back to free public Solana RPCs. **No API keys are committed to this repo.**

Next.js 14 (App Router) · CoinGecko API (Analyst plan) · Solana JSON-RPC · `next/og` share cards · Vercel.

---

Data by [CoinGecko API](https://www.coingecko.com/en/api).
