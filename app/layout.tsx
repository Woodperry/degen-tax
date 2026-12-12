import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://degentask.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'DEGEN TAX: what did your Solana bag cost you?',
  description: 'Paste a Solana wallet. See what your memecoins cost you against the same money in tokenized stocks.',
  openGraph: {
    title: 'DEGEN TAX',
    description: 'Paste a Solana wallet. See what your memecoins cost you against the same money in tokenized stocks.',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#0b0b0b', width: 'device-width', initialScale: 1 };

function Contours() {
  const lines = Array.from({ length: 14 }, (_, i) => {
    const y = 40 + i * 70;
    const a = 30 + (i % 4) * 12;
    return `M -50 ${y} C 250 ${y - a}, 450 ${y + a}, 720 ${y - a / 2} S 1150 ${y + a}, 1500 ${y - a / 3}`;
  });
  return (
    <div className="contours" aria-hidden="true">
      <svg viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice">
        {lines.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#ffffff" strokeOpacity={0.045} strokeWidth={1.2} />
        ))}
      </svg>
    </div>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap"
        />
      </head>
      <body>
        <Contours />
        <nav className="nav">
          <div className="nav-in">
            <Link href="/" className="logo">
              <span className="mark" aria-hidden="true">
                %
              </span>
              DEGEN TAX
            </Link>
            <Link href="/#check" className="pill-btn">
              Check a wallet
            </Link>
          </div>
        </nav>
        <main>{children}</main>
        <footer className="foot">
          <span>
            Market and on-chain data by{' '}
            <a href="https://www.coingecko.com/en/api" target="_blank" rel="noopener noreferrer">
              CoinGecko API
            </a>
            . Wallets read from Solana.
          </span>
          <span>Not financial advice. Built by @Theendin_ for Long Tail.</span>
        </footer>
      </body>
    </html>
  );
}
