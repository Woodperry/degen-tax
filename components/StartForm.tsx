'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PERIODS, STOCKS } from '@/lib/stocks';

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

declare global {
  interface Window {
    solana?: { connect: () => Promise<{ publicKey: { toString(): string } }> };
  }
}

export default function StartForm() {
  const router = useRouter();
  const [mode, setMode] = useState<'wallet' | 'token'>('wallet');
  const [addr, setAddr] = useState('');
  const [amount, setAmount] = useState('500');
  const [days, setDays] = useState('30');
  const [vs, setVs] = useState(STOCKS[0].id);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function connect() {
    setErr('');
    if (!window.solana) {
      // On phones, wallets live in their own apps: reopen this page inside Phantom's browser.
      if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        const here = encodeURIComponent(window.location.href);
        const ref = encodeURIComponent(window.location.origin);
        window.location.href = `https://phantom.app/ul/browse/${here}?ref=${ref}`;
        return;
      }
      return setErr('No Solana wallet found in this browser. Install Phantom or paste your address instead.');
    }
    try {
      const res = await window.solana.connect();
      setMode('wallet');
      setAddr(res.publicKey.toString());
    } catch {
      setErr('Wallet connection was cancelled.');
    }
  }

  function go(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    const a = addr.trim();
    const q = `days=${days}&vs=${vs}`;
    if (!BASE58.test(a)) return setErr(mode === 'wallet' ? "That isn't a Solana wallet address." : "That isn't a Solana token address.");
    if (mode === 'token' && !(Number(amount) > 0)) return setErr('Enter how many dollars you put in.');
    setBusy(true);
    router.push(mode === 'wallet' ? `/w/${a}?${q}` : `/t/${a}?usd=${Math.round(Number(amount))}&${q}`);
  }

  return (
    <form className="ask" id="check" onSubmit={go} noValidate>
      <div className="ask-bar">
        <input
          aria-label={mode === 'wallet' ? 'Solana wallet address' : 'Solana token address'}
          value={addr}
          onChange={(e) => setAddr(e.target.value)}
          placeholder={mode === 'wallet' ? 'Paste your Solana wallet address' : "Paste a token's mint address"}
          autoComplete="off"
          spellCheck={false}
        />
        <button className="pill-btn" aria-busy={busy}>
          {busy ? 'Counting…' : 'Get my bill ↗'}
        </button>
      </div>

      <div className="ask-row">
        <button type="button" className="pill-ghost" onClick={connect}>
          Connect Phantom
        </button>
        <button type="button" className="pill-ghost" aria-pressed={mode === 'token'} onClick={() => setMode(mode === 'token' ? 'wallet' : 'token')}>
          {mode === 'token' ? 'Back to whole wallet' : 'Just one coin'}
        </button>
      </div>

      <div className="ask-sub">
        {mode === 'token' && (
          <>
            <span>I put in $</span>
            <input className="amount" aria-label="Dollars you put in" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </>
        )}
        <select aria-label="How far back" value={days} onChange={(e) => setDays(e.target.value)}>
          {PERIODS.map((p) => (
            <option key={p} value={p}>
              {p === 365 ? 'Over the last year' : `Over the last ${p} days`}
            </option>
          ))}
        </select>
        <span>vs</span>
        <select aria-label="Stock to compare with" value={vs} onChange={(e) => setVs(e.target.value)}>
          {STOCKS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.ticker})
            </option>
          ))}
        </select>
      </div>
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
    </form>
  );
}
