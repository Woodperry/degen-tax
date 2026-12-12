import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "SHOULD'VE BOUGHT STOCKS",
  description: 'Your Solana memecoin bag vs. the same money in tokenized stocks. See your Degen Tax.',
  openGraph: {
    title: "SHOULD'VE BOUGHT STOCKS",
    description: 'Your Solana memecoin bag vs. the same money in tokenized stocks. See your Degen Tax.',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#0a0d14', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top wrap">
          <Link href="/" className="brand">
            SHOULD&apos;VE <span>BOUGHT</span> STOCKS
          </Link>
        </header>
        <main className="wrap">{children}</main>
        <footer className="foot wrap">
          <span>
            Data by{' '}
            <a href="https://www.coingecko.com/en/api" target="_blank" rel="noopener noreferrer">
              CoinGecko API
            </a>
          </span>
          <span>Wallets read from Solana · Stocks are xStocks on Solana · Not financial advice</span>
        </footer>
      </body>
    </html>
  );
}
