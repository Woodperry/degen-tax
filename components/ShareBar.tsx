'use client';

import { useState } from 'react';

export default function ShareBar({ title, tone, ticker }: { title: string; tone: 'loss' | 'win' | 'even'; ticker: string }) {
  const [copied, setCopied] = useState(false);

  function tweet() {
    const line =
      tone === 'loss'
        ? `${title} 💀\n\nMy Solana bag vs ${ticker}. Should've bought stocks.\n\nWhat's your Degen Tax?`
        : tone === 'win'
          ? `${title} 🏆\n\nMy Solana bag vs ${ticker}. Wall Street could never.\n\nWhat's your Degen Tax?`
          : `My Solana bag vs ${ticker}: ${title}\n\nWhat's your Degen Tax?`;
    const url = `https://x.com/intent/post?text=${encodeURIComponent(line)}&url=${encodeURIComponent(window.location.href)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  }

  return (
    <div className="share">
      <button className="btn" onClick={tweet}>
        Post my verdict on X
      </button>
      <button className="btn ghost" style={{ marginTop: 0 }} onClick={copy}>
        {copied ? 'Link copied' : 'Copy link'}
      </button>
    </div>
  );
}
