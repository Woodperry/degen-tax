'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PERIODS, STOCKS } from '@/lib/stocks';

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

declare global {
  interface Window {
    solana?: { isPhantom?: boolean; connect: () => Promise<{ publicKey: { toString(): string } }> };
  }
}

export default function StartForm() {
  const router = useRouter();
  const [mode, setMode] = useState<'wallet' | 'token'>('wallet');
  const [wallet, setWallet] = useState('');
  const [mint, setMint] = useState('');
  const [amount, setAmount] = useState('500');
  const [days, setDays] = useState('30');
  const [vs, setVs] = useState(STOCKS[0].id);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function connect() {
    setErr('');
    if (!window.solana) {
      setErr('No Solana wallet found in this browser. Paste your address instead.');
      return;
    }
    try {
      const res = await window.solana.connect();
      setWallet(res.publicKey.toString());
    } catch {
      setErr('Wallet connection was cancelled.');
    }
  }

  function go(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    const q = `days=${days}&vs=${vs}`;
    if (mode === 'wallet') {
      const w = wallet.trim();
      if (!BASE58.test(w)) return setErr("That doesn't look like a Solana wallet address.");
      setBusy(true);
      router.push(`/w/${w}?${q}`);
    } else {
      const m = mint.trim();
      const usd = Number(amount);
      if (!BASE58.test(m)) return setErr("That doesn't look like a Solana token address.");
      if (!(usd > 0)) return setErr('Enter how many dollars you put in.');
      setBusy(true);
      router.push(`/t/${m}?usd=${Math.round(usd)}&${q}`);
    }
  }

  return (
    <form className="card" onSubmit={go}>
      <div className="tabs" role="tablist">
        <button type="button" className={`tab ${mode === 'wallet' ? 'on' : ''}`} onClick={() => setMode('wallet')}>
          My wallet
        </button>
        <button type="button" className={`tab ${mode === 'token' ? 'on' : ''}`} onClick={() => setMode('token')}>
          One coin
        </button>
      </div>

      {mode === 'wallet' ? (
        <>
          <label htmlFor="w">Solana wallet address</label>
          <input id="w" value={wallet} onChange={(e) => setWallet(e.target.value)} placeholder="Paste any Solana address" autoComplete="off" spellCheck={false} />
          <button type="button" className="btn ghost" onClick={connect}>
            Or connect Phantom / Solflare
          </button>
        </>
      ) : (
        <>
          <label htmlFor="m">Token address (mint)</label>
          <input id="m" value={mint} onChange={(e) => setMint(e.target.value)} placeholder="Paste a Solana token address" autoComplete="off" spellCheck={false} />
          <label htmlFor="a">Dollars you put in</label>
          <input id="a" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </>
      )}

      <div className="row2">
        <div>
          <label htmlFor="d">How long ago</label>
          <select id="d" value={days} onChange={(e) => setDays(e.target.value)}>
            {PERIODS.map((p) => (
              <option key={p} value={p}>
                {p === 365 ? '1 year' : `${p} days`}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="v">Instead of…</label>
          <select id="v" value={vs} onChange={(e) => setVs(e.target.value)}>
            {STOCKS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.ticker} · {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button className="btn" disabled={busy}>
        {busy ? 'Doing the painful math…' : 'Show me the damage'}
      </button>
      {err && <div className="err">{err}</div>}
      <p className="hint">
        Read-only. Pasting an address or connecting only reads public balances from Solana. Nothing is signed or sent.
      </p>
    </form>
  );
}
