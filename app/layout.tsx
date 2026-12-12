import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://degentask.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'DEGEN TAX: what did your Solana bag cost you?',
  description: 'File your degen tax return. Your Solana memecoins vs. the same money in tokenized stocks.',
  openGraph: {
    title: 'DEGEN TAX',
    description: 'File your degen tax return. Your Solana memecoins vs. the same money in tokenized stocks.',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#d3e3cc', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Courier+Prime:wght@400;700&display=swap"
        />
      </head>
      <body>
        <header className="agency">
          <div className="agency-in">
            <Link href="/" className="seal" aria-label="DEGEN TAX home">
              <span className="seal-ring">DT</span>
              <span className="seal-name">
                <strong>Department of Degen Tax</strong>
                <small>Solana division, est. the first time you aped</small>
              </span>
            </Link>
          </div>
        </header>
        <main className="desk">{children}</main>
        <footer className="foot">
          <p>
            Data by{' '}
            <a href="https://www.coingecko.com/en/api" target="_blank" rel="noopener noreferrer">
              CoinGecko API
            </a>
            . Wallets are read from Solana. Stocks are xStocks on Solana.
          </p>
          <p>Not a real tax and not financial advice. Built by @Theendin_ for Long Tail.</p>
        </footer>
      </body>
    </html>
  );
}
