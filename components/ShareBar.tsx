'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ShareBar({ tone, amount, ticker }: { tone: 'loss' | 'win' | 'even'; amount: string; ticker: string }) {
  const [copied, setCopied] = useState(false);

  function post() {
    const text =
      tone === 'loss'
        ? `My Degen Tax: ${amount} 💀\n\nThat's what my Solana bag cost me vs ${ticker}. Should've bought stocks.\n\nWhat's yours?`
        : tone === 'win'
          ? `My Solana bag beat ${ticker} by ${amount} 🏆\n\nWall Street could never.\n\nWhat's your Degen Tax?`
          : `My Solana bag vs ${ticker}: dead even.\n\nWhat's your Degen Tax?`;
    window.open(
      `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(window.location.href)}`,
      '_blank',
      'noopener,noreferrer',
    );
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <div className="share">
      <button className="pill-btn" onClick={post}>
        Post it on X ↗
      </button>
      <button className="pill-ghost" onClick={copy}>
        {copied ? 'Link copied' : 'Copy link'}
      </button>
      <Link className="pill-ghost" href="/">
        Check another wallet
      </Link>
    </div>
  );
}
