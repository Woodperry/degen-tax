import { ImageResponse } from 'next/og';

export const runtime = 'edge';

const BG = '#0b0b0b';
const CARD = '#151515';
const LINE = '#262626';
const TEXT = '#ededed';
const MUTED = '#9a9a9a';
const GREEN = '#4ade3a';
const RED = '#ff4545';

function money(n: number) {
  if (!Number.isFinite(n)) return '$0';
  const abs = Math.abs(n);
  const s = abs >= 1e6 ? `$${(abs / 1e6).toFixed(2)}M` : abs >= 1000 ? `$${Math.round(abs).toLocaleString('en-US')}` : `$${abs.toFixed(2)}`;
  return n < 0 ? `-${s}` : s;
}

function clip(v: string | null, max: number) {
  return String(v ?? '').slice(0, max);
}

async function font(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534 (KHTML, like Gecko)' },
    }).then((r) => r.text());
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype|woff)'\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const tone = q.get('tone') === 'win' ? 'win' : q.get('tone') === 'even' ? 'even' : 'loss';
  const accent = tone === 'loss' ? RED : GREEN;
  const ticker = clip(q.get('ticker'), 10) || 'SPYx';
  const subj = clip(q.get('subj'), 40);
  const days = Number(q.get('days')) || 30;
  const period = days === 365 ? 'last year' : `last ${days} days`;
  const then = Number(q.get('then')) || 0;
  const now = Number(q.get('now')) || 0;
  const stk = Number(q.get('stk')) || 0;
  const tax = Math.abs(stk - now);
  const headline = tone === 'loss' ? 'Degen Tax paid.' : tone === 'win' ? 'I beat Wall Street.' : 'Dead even.';

  const [heavy, mono] = await Promise.all([font('Inter+Tight', 800), font('JetBrains+Mono', 500)]);
  const fonts = [
    ...(heavy ? [{ name: 'Tight', data: heavy, weight: 800 as const }] : []),
    ...(mono ? [{ name: 'Mono', data: mono, weight: 500 as const }] : []),
  ];

  const stat = (label: string, value: string, color: string) => (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, background: CARD, border: `2px solid ${LINE}`, borderRadius: 26, padding: '18px 24px' }}>
      <span style={{ fontSize: 22, color: MUTED, fontFamily: 'Mono' }}>{label}</span>
      <span style={{ fontSize: 44, color, letterSpacing: -1.5 }}>{value}</span>
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: BG, color: TEXT, padding: '44px 56px', fontFamily: 'Tight' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', width: 50, height: 50, borderRadius: 50, background: TEXT, color: BG, alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>%</div>
            <span style={{ fontSize: 28, letterSpacing: 1 }}>DEGEN TAX</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: CARD, border: `2px solid ${LINE}`, borderRadius: 40, padding: '10px 22px', fontSize: 22, color: MUTED, fontFamily: 'Mono' }}>
            <div style={{ display: 'flex', width: 12, height: 12, borderRadius: 12, background: accent }} />
            {`${subj} · ${period} · vs ${ticker}`}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 34 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignSelf: 'flex-start' }}>
            <span style={{ fontSize: 64, letterSpacing: -3, lineHeight: 1 }}>{headline}</span>
            <div style={{ display: 'flex', height: 8, borderRadius: 8, background: accent, marginTop: 10, width: '100%' }} />
          </div>
          <span style={{ fontSize: 168, letterSpacing: -9, lineHeight: 1, color: accent, marginTop: 8 }}>{money(tax)}</span>
        </div>

        <div style={{ display: 'flex', gap: 16, marginTop: 'auto' }}>
          {stat('Put in', money(then), TEXT)}
          {stat('Coins today', money(now), now >= then ? GREEN : RED)}
          {stat(`In ${ticker}`, money(stk), TEXT)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18, fontSize: 20, color: MUTED, fontFamily: 'Mono' }}>
          <span>Data by CoinGecko API · wallet read from Solana</span>
          <span style={{ color: TEXT }}>degentask.vercel.app</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: fonts.length ? fonts : undefined },
  );
}
