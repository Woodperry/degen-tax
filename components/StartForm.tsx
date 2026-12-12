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
  const [wallet, setWallet] = useState('');
  const [mint, setMint] = useState('');
  const [amount, setAmount] = useState('500');
  const [days, setDays] = useState('30');
  const [vs, setVs] = useState(STOCKS[0].id);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function connect() {
    setErr('');
    if (!window.solana) return setErr('No Solana wallet found in this browser. Paste your address on line 2 instead.');
    try {
      const res = await window.solana.connect();
      setWallet(res.publicKey.toString());
    } catch {
      setErr('Wallet connection was cancelled.');
    }
  }

  function file(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    const q = `days=${days}&vs=${vs}`;
    if (mode === 'wallet') {
      const w = wallet.trim();
      if (!BASE58.test(w)) return setErr("Line 2 isn't a Solana wallet address. Check it and file again.");
      setBusy(true);
      router.push(`/w/${w}?${q}`);
    } else {
      const m = mint.trim();
      const usd = Number(amount);
      if (!BASE58.test(m)) return setErr("Line 2 isn't a Solana token address. Check it and file again.");
      if (!(usd > 0)) return setErr('Line 3 needs a dollar amount.');
      setBusy(true);
      router.push(`/t/${m}?usd=${Math.round(usd)}&${q}`);
    }
  }

  return (
    <form className="sheet" onSubmit={file} noValidate>
      <div className="sheet-head">
        <div className="formno">
          <b>DT-1</b>
          <span>Form</span>
        </div>
        <div className="sheet-title">
          <h1>Degen tax return</h1>
          <p>Declare your bag. We price every coin against the same money in tokenized stocks and assess what your trades really cost you.</p>
        </div>
        <div className="year">
          <small>Tax year</small>
          <b>2026</b>
        </div>
      </div>

      <div className="line">
        <div className="ln">1</div>
        <div className="lc">
          <span className="lbl">What are you declaring?</span>
          <div className="boxes" role="radiogroup" aria-label="What are you declaring?">
            <button type="button" role="radio" aria-checked={mode === 'wallet'} className="box" onClick={() => setMode('wallet')}>
              <i aria-hidden="true">{mode === 'wallet' ? 'X' : ''}</i> My whole wallet
            </button>
            <button type="button" role="radio" aria-checked={mode === 'token'} className="box" onClick={() => setMode('token')}>
              <i aria-hidden="true">{mode === 'token' ? 'X' : ''}</i> One coin I bought
            </button>
          </div>
        </div>
      </div>

      {mode === 'wallet' ? (
        <div className="line">
          <div className="ln">2</div>
          <div className="lc">
            <label htmlFor="w">Solana wallet address</label>
            <p className="help">Read-only. We look at public balances and never ask you to sign anything.</p>
            <input id="w" value={wallet} onChange={(e) => setWallet(e.target.value)} placeholder="Paste your Solana address" autoComplete="off" spellCheck={false} />
            <button type="button" className="linkish" onClick={connect}>
              Fill it in from Phantom or Solflare
            </button>
          </div>
        </div>
      ) : (
        <div className="split">
          <div className="line">
            <div className="ln">2</div>
            <div className="lc">
              <label htmlFor="m">Token address</label>
              <p className="help">The coin&apos;s mint address on Solana.</p>
              <input id="m" value={mint} onChange={(e) => setMint(e.target.value)} placeholder="DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" autoComplete="off" spellCheck={false} />
            </div>
          </div>
          <div className="line">
            <div className="ln">3</div>
            <div className="lc">
              <label htmlFor="a">Dollars you put in</label>
              <p className="help">Whole dollars are fine.</p>
              <input id="a" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="500" />
            </div>
          </div>
        </div>
      )}

      <div className="split">
        <div className="line">
          <div className="ln">{mode === 'wallet' ? 3 : 4}</div>
          <div className="lc">
            <label htmlFor="d">Assessment period</label>
            <p className="help">How far back we look.</p>
            <select id="d" value={days} onChange={(e) => setDays(e.target.value)}>
              {PERIODS.map((p) => (
                <option key={p} value={p}>
                  {p === 365 ? 'The last year' : `The last ${p} days`}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="line">
          <div className="ln">{mode === 'wallet' ? 4 : 5}</div>
          <div className="lc">
            <label htmlFor="v">The stock you could have bought</label>
            <p className="help">Tokenized stocks on Solana.</p>
            <select id="v" value={vs} onChange={(e) => setVs(e.target.value)}>
              {STOCKS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.ticker})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="sign">
        <p>By filing, you accept that hindsight is free and the stamp is final. Prices come from CoinGecko. Balances come from Solana.</p>
        <button className="file" aria-busy={busy}>
          {busy ? 'Assessing your bag…' : 'File my return'}
        </button>
      </div>
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
    </form>
  );
}
