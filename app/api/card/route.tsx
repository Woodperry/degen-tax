import { ImageResponse } from 'next/og';

export const runtime = 'edge';

function money(v: string | null) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '$0';
  const abs = Math.abs(n);
  const s = abs >= 1e6 ? `$${(abs / 1e6).toFixed(2)}M` : abs >= 1000 ? `$${Math.round(abs).toLocaleString('en-US')}` : `$${abs.toFixed(2)}`;
  return n < 0 ? `-${s}` : s;
}

function clip(v: string | null, max: number) {
  return String(v ?? '').slice(0, max);
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const tone = q.get('tone') === 'win' ? 'win' : q.get('tone') === 'even' ? 'even' : 'loss';
  const accent = tone === 'win' ? '#2ee59d' : tone === 'even' ? '#ffcf4a' : '#ff4d5e';
  const title = clip(q.get('title'), 60) || "Should've bought stocks";
  const ticker = clip(q.get('ticker'), 10) || 'SPYx';
  const subj = clip(q.get('subj'), 40);
  const days = Number(q.get('days')) || 30;
  const period = days === 365 ? '1 year' : `${days} days`;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#0a0d14', color: '#eef1f7', padding: '56px 64px', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', fontSize: 26, fontWeight: 900, letterSpacing: 1, gap: 10 }}>
          <span>SHOULD&apos;VE</span>
          <span style={{ color: '#ff4d5e' }}>BOUGHT</span>
          <span>STOCKS</span>
        </div>
        <div style={{ display: 'flex', marginTop: 34, fontSize: 26, color: '#8b94a8' }}>
          {subj} · last {period} · vs {ticker}
        </div>
        <div style={{ display: 'flex', marginTop: 10, fontSize: 76, fontWeight: 900, color: accent, letterSpacing: -2, lineHeight: 1 }}>{title}</div>

        <div style={{ display: 'flex', marginTop: 'auto', gap: 24 }}>
          {[
            { label: 'PUT IN', value: money(q.get('then')), color: '#eef1f7' },
            { label: 'COINS TODAY', value: money(q.get('now')), color: Number(q.get('now')) >= Number(q.get('then')) ? '#2ee59d' : '#ff4d5e' },
            { label: `IN ${ticker} INSTEAD`, value: money(q.get('stk')), color: '#2ee59d' },
          ].map((b) => (
            <div key={b.label} style={{ display: 'flex', flexDirection: 'column', flex: 1, background: '#121722', border: '2px solid #222a3a', borderRadius: 22, padding: '22px 26px' }}>
              <div style={{ display: 'flex', fontSize: 22, color: '#8b94a8', letterSpacing: 2 }}>{b.label}</div>
              <div style={{ display: 'flex', fontSize: 52, fontWeight: 900, color: b.color, marginTop: 6 }}>{b.value}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', marginTop: 22, fontSize: 20, color: '#8b94a8' }}>Data by CoinGecko API · Wallets read from Solana · xStocks on Solana</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
