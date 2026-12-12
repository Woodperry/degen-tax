import Link from 'next/link';
import type { Result } from '@/lib/compare';
import { date, pct, price, usd } from '@/lib/format';
import { PERIODS, STOCKS } from '@/lib/stocks';
import { geckoTerminalUrl } from '@/lib/coingecko';
import Squiggle from './Squiggle';
import ShareBar from './ShareBar';

type Props = {
  result: Result;
  basePath: string;
  keep?: string;
  taxpayer: string;
  cardUrl: string;
};

export default function Report({ result: r, basePath, keep = '', taxpayer, cardUrl }: Props) {
  const link = (days: number, vs: string) => `${basePath}?${keep ? keep + '&' : ''}days=${days}&vs=${vs}`;
  const tax = r.totals.degenTax;
  const tone: 'loss' | 'win' | 'even' = Math.abs(tax) < 1 ? 'even' : tax > 0 ? 'loss' : 'win';
  const anyLate = r.rows.some((x) => x.bornLate);
  const period = r.days === 365 ? 'the last year' : `the last ${r.days} days`;

  if (!r.rows.length) {
    return (
      <div className="empty">
        <h1>Nothing to tax here</h1>
        <p>
          This wallet holds no coins worth $1 or more that CoinGecko can price back that far. Stablecoins and SOL are left out
          on purpose.
          {r.skipped.length > 0 && ` Skipped: ${r.skipped.map((s) => `${s.symbol} (${s.reason})`).join(', ')}.`}
        </p>
        <Link className="pill-btn" href="/">
          Check another wallet
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className={`hero ${tone === 'loss' ? 'loss' : ''}`}>
        <div className="status">
          <span className="mark" aria-hidden="true">
            %
          </span>
          <div>
            <b>{taxpayer}</b>
            <span>
              <i className={`dot ${tone === 'loss' ? 'red' : ''}`} /> {period} vs {r.stock.name} ({r.stock.ticker})
            </span>
          </div>
        </div>

        <h1 className="big" style={{ marginBottom: 0 }}>
          {tone === 'loss' ? (
            <>
              Degen Tax <Squiggle tone="red">paid.</Squiggle>
            </>
          ) : tone === 'win' ? (
            <>
              You beat <Squiggle>Wall Street.</Squiggle>
            </>
          ) : (
            <>
              Dead <Squiggle>even.</Squiggle>
            </>
          )}
        </h1>
        <div className={`bill-amt ${tone === 'loss' ? 'loss' : 'win'}`}>{usd(Math.abs(tax))}</div>
        <p className="lede" style={{ maxWidth: '44ch' }}>
          {anyLate ? 'From each coin’s first trading day in the window' : `Since ${date(r.periodStart)}`}, your coins went from{' '}
          {usd(r.totals.valueThen)} to {usd(r.totals.valueNow)}. The same money in {r.stock.name} would be {usd(r.totals.ifStock)}.
        </p>

        <div className="duel">
          <div className="stat">
            <small>You put in</small>
            <b>{usd(r.totals.valueThen)}</b>
            <span>{date(r.periodStart)}</span>
          </div>
          <div className="stat">
            <small>Your coins today</small>
            <b className={r.totals.bagChangePct >= 0 ? 'up' : 'down'}>{usd(r.totals.valueNow)}</b>
            <span className={r.totals.bagChangePct >= 0 ? 'up' : 'down'}>{pct(r.totals.bagChangePct)}</span>
          </div>
          <div className="stat">
            <small>In {r.stock.ticker} instead</small>
            <b>{usd(r.totals.ifStock)}</b>
            <span className={r.stockChangePct >= 0 ? 'up' : 'down'}>{pct(r.stockChangePct)}</span>
          </div>
        </div>

        <ShareBar tone={tone} amount={usd(Math.abs(tax))} ticker={r.stock.ticker} />
      </section>

      <section className="section" style={{ paddingTop: 30 }}>
        <div className="section-head">
          <h2>Coin by coin</h2>
          <p>What each one cost you against {r.stock.name}.</p>
        </div>
        <div className="rows">
          {r.rows.map((x) => {
            const owed = x.ifStock - x.valueNow;
            const Wrap = x.pool ? 'a' : 'div';
            return (
              <Wrap
                key={x.mint}
                className="row"
                {...(x.pool ? { href: geckoTerminalUrl(x.pool), target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {x.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="av" src={x.imageUrl} alt="" />
                ) : (
                  <span className="av">{x.symbol.slice(0, 2)}</span>
                )}
                <span className="row-main">
                  <b>${x.symbol}</b>
                  <small>
                    {usd(x.valueThen)} → {usd(x.valueNow)} · {price(x.priceThen)} → {price(x.priceNow)}
                    {x.bornLate ? ` · from ${date(x.startTs)}` : ''}
                  </small>
                </span>
                <span className="row-end">
                  <span className={owed > 0 ? 'down' : 'up'}>{owed > 0 ? `−${usd(owed)}` : `+${usd(-owed)}`}</span>
                  <small>
                    {r.stock.ticker} {usd(x.ifStock)}
                  </small>
                </span>
              </Wrap>
            );
          })}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 50 }}>
        <div className="section-head">
          <h2>Try another angle</h2>
        </div>
        <div className="chips">
          {PERIODS.map((d) => (
            <Link key={d} className="pill-ghost" aria-pressed={d === r.days} href={link(d, r.stock.id)}>
              {d === 365 ? '1 year' : `${d} days`}
            </Link>
          ))}
        </div>
        <div className="chips">
          {STOCKS.map((s) => (
            <Link key={s.id} className="pill-ghost" aria-pressed={s.id === r.stock.id} href={link(r.days, s.id)}>
              {s.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 50 }}>
        <div className="section-head">
          <h2>Your card</h2>
          <p>This is what shows up when you post your link.</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cardimg" src={cardUrl} alt="Your Degen Tax share card" width={1200} height={630} />
        <p className="note">
          Data by CoinGecko API. Balances are read from Solana. Each coin is priced from its most liquid pool&apos;s daily candles on CoinGecko; the
          stock side uses the {r.stock.name} xStock on Solana, priced by CoinGecko. It assumes you held today&apos;s amounts the
          whole time. Stablecoins and SOL are left out.
          {r.skipped.length > 0 && ` Skipped: ${r.skipped.map((s) => `${s.symbol} (${s.reason})`).join(', ')}.`}
        </p>
      </section>
    </>
  );
}
