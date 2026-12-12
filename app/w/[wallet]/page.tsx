import type { Metadata } from 'next';
import { cache } from 'react';
import Report from '@/components/Report';
import ErrorBox from '@/components/ErrorBox';
import { compareWallet } from '@/lib/compare';
import { cardQuery } from '@/lib/card';
import { shortAddr, verdict } from '@/lib/format';
import { isAddress } from '@/lib/solana';
import { parseDays } from '@/lib/stocks';

export const maxDuration = 60;

type Props = { params: { wallet: string }; searchParams: { days?: string; vs?: string } };

const run = cache(async (wallet: string, days: number, vs?: string) => compareWallet(wallet, days, vs));

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  if (!isAddress(params.wallet)) return {};
  try {
    const r = await run(params.wallet, parseDays(searchParams.days), searchParams.vs);
    if (!r.rows.length) return {};
    const v = verdict(r.totals.degenTax, r.stock.ticker, r.totals.valueThen);
    const img = cardQuery(r, `Wallet ${shortAddr(params.wallet)}`);
    return {
      title: `${v.title} · DEGEN TAX`,
      openGraph: { title: v.title, images: [{ url: img, width: 1200, height: 630 }] },
      twitter: { card: 'summary_large_image', title: v.title, images: [img] },
    };
  } catch {
    return {};
  }
}

export default async function WalletPage({ params, searchParams }: Props) {
  if (!isAddress(params.wallet)) return <ErrorBox message="That isn't a valid Solana wallet address." />;
  const days = parseDays(searchParams.days);
  try {
    const r = await run(params.wallet, days, searchParams.vs);
    const subject = `Wallet ${shortAddr(params.wallet)}`;
    return <Report result={r} basePath={`/w/${params.wallet}`} taxpayer={subject} cardUrl={cardQuery(r, subject)} />;
  } catch (e) {
    return <ErrorBox message={(e as Error).message} />;
  }
}
