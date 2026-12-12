import type { Metadata } from 'next';
import { cache } from 'react';
import Report from '@/components/Report';
import ErrorBox from '@/components/ErrorBox';
import { compareToken } from '@/lib/compare';
import { cardQuery } from '@/lib/card';
import { usd, verdict } from '@/lib/format';
import { isAddress } from '@/lib/solana';
import { parseDays } from '@/lib/stocks';

export const maxDuration = 60;

type Props = { params: { mint: string }; searchParams: { days?: string; vs?: string; usd?: string } };

function amount(v?: string) {
  const n = Math.round(Number(v));
  return n > 0 && n <= 10_000_000 ? n : 500;
}

const run = cache(async (mint: string, dollars: number, days: number, vs?: string) => compareToken(mint, dollars, days, vs));

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  if (!isAddress(params.mint)) return {};
  try {
    const dollars = amount(searchParams.usd);
    const r = await run(params.mint, dollars, parseDays(searchParams.days), searchParams.vs);
    const v = verdict(r.totals.degenTax, r.stock.ticker, r.totals.valueThen);
    const img = cardQuery(r, `${usd(dollars)} in $${r.rows[0].symbol}`);
    return {
      title: `${v.title} · DEGEN TAX`,
      openGraph: { title: v.title, images: [{ url: img, width: 1200, height: 630 }] },
      twitter: { card: 'summary_large_image', title: v.title, images: [img] },
    };
  } catch {
    return {};
  }
}

export default async function TokenPage({ params, searchParams }: Props) {
  if (!isAddress(params.mint)) return <ErrorBox message="That isn't a valid Solana token address." />;
  const dollars = amount(searchParams.usd);
  try {
    const r = await run(params.mint, dollars, parseDays(searchParams.days), searchParams.vs);
    const subject = `${usd(dollars)} in $${r.rows[0].symbol}`;
    return <Report result={r} basePath={`/t/${params.mint}`} keep={`usd=${dollars}`} taxpayer={subject} cardUrl={cardQuery(r, subject)} />;
  } catch (e) {
    return <ErrorBox message={(e as Error).message} />;
  }
}
