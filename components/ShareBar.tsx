'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ShareBar({ tone, amount, ticker }: { tone: 'loss' | 'win' | 'even'; amount: string; ticker: string }) {
  const [copied, setCopied] = useState(false);

  function post() {
    const text =
      tone === 'loss'
        ? `Just got my Degen Tax bill: ${amount} 💀\n\nThat's what my Solana bag cost me vs ${ticker}. Should've bought stocks.\n\nFile yours:`
        : tone === 'win'
          ? `The Degen Tax office owes ME ${amount} 🏆\n\nMy Solana bag beat ${ticker}. Wall Street could never.\n\nFile yours:`
          : `My Solana bag vs ${ticker}: dead even. No Degen Tax due.\n\nFile yours:`;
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
    <div className="actions">
      <button className="file" onClick={post}>
        Post my bill on X
      </button>
      <button className="ghost" onClick={copy}>
        {copied ? 'Link copied' : 'Copy link'}
      </button>
      <Link className="ghost" href="/">
        File another return
      </Link>
    </div>
  );
}
