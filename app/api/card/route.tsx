import { ImageResponse } from 'next/og';

export const runtime = 'edge';

const INK = '#142a1f';
const SOFT = '#4b6457';
const SHEET = '#f3f8ef';
const PAPER = '#d3e3cc';
const STAMP = '#c8102e';
const REFUND = '#127047';
const CARBON = '#2440a8';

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
  const color = tone === 'loss' ? STAMP : REFUND;
  const ticker = clip(q.get('ticker'), 10) || 'SPYx';
  const subj = clip(q.get('subj'), 40);
  const days = Number(q.get('days')) || 30;
  const period = days === 365 ? 'the last year' : `the last ${days} days`;
  const then = Number(q.get('then')) || 0;
  const now = Number(q.get('now')) || 0;
  const stk = Number(q.get('stk')) || 0;
  const tax = Math.abs(stk - now);

  const [archivo, courier] = await Promise.all([font('Archivo+Narrow', 700), font('Courier+Prime', 700)]);
  const fonts = [
    ...(archivo ? [{ name: 'Form', data: archivo, weight: 700 as const }] : []),
    ...(courier ? [{ name: 'Typed', data: courier, weight: 700 as const }] : []),
  ];

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: PAPER, padding: 34, fontFamily: 'Form' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: SHEET, border: `4px solid ${INK}`, position: 'relative' }}>
          <div style={{ display: 'flex', borderBottom: `4px solid ${INK}` }}>
            <div style={{ display: 'flex', flexDirection: 'column', padding: '14px 22px', borderRight: `4px solid ${INK}` }}>
              <div style={{ fontSize: 46, color: INK, lineHeight: 1 }}>DT-9</div>
              <div style={{ fontSize: 18, color: SOFT }}>Notice</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', padding: '14px 24px', flex: 1 }}>
              <div style={{ fontSize: 22, color: SOFT }}>Department of Degen Tax</div>
              <div style={{ fontSize: 48, color: INK, lineHeight: 1 }}>
                {tone === 'loss' ? 'Notice of degen tax assessed' : tone === 'win' ? 'Notice of refund' : 'Notice of no change'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', borderBottom: `2px solid #8fb09b`, fontSize: 22 }}>
            <div style={{ display: 'flex', flexDirection: 'column', padding: '10px 24px', flex: 1 }}>
              <span style={{ color: SOFT, fontSize: 17 }}>Taxpayer</span>
              <span style={{ color: CARBON, fontFamily: 'Typed' }}>{subj}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', padding: '10px 24px', flex: 1, borderLeft: `2px solid #8fb09b` }}>
              <span style={{ color: SOFT, fontSize: 17 }}>Period</span>
              <span style={{ color: CARBON, fontFamily: 'Typed' }}>{period}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', padding: '10px 24px', flex: 1, borderLeft: `2px solid #8fb09b` }}>
              <span style={{ color: SOFT, fontSize: 17 }}>Compared with</span>
              <span style={{ color: CARBON, fontFamily: 'Typed' }}>{ticker}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', padding: '18px 24px 0', flex: 1 }}>
            <div style={{ fontSize: 24, color: INK }}>{tone === 'win' ? 'Refund owed to you' : 'Total degen tax due'}</div>
            <div style={{ fontSize: 132, color, fontFamily: 'Typed', lineHeight: 1, letterSpacing: -4 }}>{money(String(tax))}</div>
            <div style={{ display: 'flex', fontSize: 24, color: SOFT, marginTop: 'auto', marginBottom: 20, fontFamily: 'Typed' }}>
              {`Put in ${money(String(then))}  ·  coins now ${money(String(now))}  ·  in ${ticker} ${money(String(stk))}`}
            </div>
          </div>

          <div
            style={{
              position: 'absolute', right: 40, top: 200, display: 'flex', flexDirection: 'column', alignItems: 'center',
              border: `8px solid ${color}`, borderRadius: 10, padding: '10px 26px 8px', color, transform: 'rotate(-12deg)', opacity: 0.88,
            }}
          >
            <div style={{ fontSize: 96, lineHeight: 0.9, letterSpacing: 4 }}>{tone === 'loss' ? 'PAID' : tone === 'win' ? 'REFUND' : 'EVEN'}</div>
            <div style={{ fontSize: 24, letterSpacing: 3 }}>{tone === 'loss' ? 'IN FULL, BY YOU' : tone === 'win' ? 'APPROVED' : 'NO CHANGE'}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: `4px solid ${INK}`, padding: '10px 24px', fontSize: 19, color: SOFT, background: PAPER }}>
            <span>Data by CoinGecko API. Wallet read from Solana.</span>
            <span style={{ color: INK }}>degentask.vercel.app</span>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: fonts.length ? fonts : undefined },
  );
}
