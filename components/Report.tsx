import Link from 'next/link';
import type { Result } from '@/lib/compare';
import { date, pct, price, usd, verdict } from '@/lib/format';
import { PERIODS, STOCKS } from '@/lib/stocks';
import { geckoTerminalUrl } from '@/lib/coingecko';
import ShareBar from './ShareBar';

type Props = {
  result: Result;
  /** Path without query, e.g. /w/<wallet> */
  basePath: string;
  /** Extra query to keep (e.g. usd=500 for single-coin mode) */
  keep?: string;
  subject: string; // "This wallet" / "$500 in BONK"
  cardUrl: string;
};

export default function Report({ result: r, basePath, keep = '', subject, cardUrl }: Props) {
  const v = verdict(r.totals.degenTax, r.stock.ticker);
  const link = (days: number, vs: string) => `${basePath}?${keep ? keep + '&' : ''}days=${days}&vs=${vs}`;
  const anyLate = r.rows.some((x) => x.bornLate);

  if (!r.rows.length) {
    return (
      <div className="empty">
        <h2>No long-tail coins to compare.</h2>
        <p>
          We didn&apos;t find coins worth $1+ with CoinGecko price history here. Stablecoins and SOL are left out on purpose.
          {r.skipped.length > 0 && ` Skipped: ${r.skipped.map((s) => `${s.symbol} (${s.reason})`).join(', ')}.`}
        </p>
        <Link className="btn" href="/">
          Try another
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className={`verdict ${v.tone}`}>
        <div className="kicker">
          {subject} · last {r.days === 365 ? 'year' : `${r.days} days`} · vs {r.stock.ticker}
        </div>
        <h1>{v.title}</h1>
        <p>
          {anyLate ? 'Starting from each coin’s first trading day in the window' : `Since ${date(r.periodStart)}`}, the bag went
          from <b>{usd(r.totals.valueThen)}</b> to <b>{usd(r.totals.valueNow)}</b> ({pct(r.totals.bagChangePct)}). The same money
          in <b>{r.stock.ticker}</b> ({r.stock.name}, {pct(r.stockChangePct)}) would be <b>{usd(r.totals.ifStock)}</b>.
        </p>
      </section>

      <div className="duel">
        <div className="side bag">
          <div className="lbl">Your coins today</div>
          <div className="big">{usd(r.totals.valueNow)}</div>
          <div className={`sub ${r.totals.bagChangePct >= 0 ? 'up' : 'down'}`}>{pct(r.totals.bagChangePct)}</div>
        </div>
        <div className="side stk">
          <div className="lbl">In {r.stock.ticker} instead</div>
          <div className="big">{usd(r.totals.ifStock)}</div>
          <div className={`sub ${r.stockChangePct >= 0 ? 'up' : 'down'}`}>{pct(r.stockChangePct)}</div>
        </div>
      </div>

      <div className="controls">
        {PERIODS.map((d) => (
          <Link key={d} className={`chip ${d === r.days ? 'on' : ''}`} href={link(d, r.stock.id)}>
            {d === 365 ? '1Y' : `${d}D`}
          </Link>
        ))}
        <span className="sep" />
        {STOCKS.map((s) => (
          <Link key={s.id} className={`chip ${s.id === r.stock.id ? 'on' : ''}`} href={link(r.days, s.id)}>
            {s.ticker}
          </Link>
        ))}
      </div>

      <ShareBar title={v.title} tone={v.tone} ticker={r.stock.ticker} />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cardimg" src={cardUrl} alt={`Share card: ${v.title}`} width={1200} height={630} />

      <div className="tbl">
        <div className="tr head">
          <div>Coin</div>
          <div className="num hide-sm">Then</div>
          <div className="num">Now</div>
          <div className="num">In {r.stock.ticker}</div>
        </div>
        {r.rows.map((x) => (
          <div className="tr" key={x.mint}>
            <div className="tok">
              {x.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={x.imageUrl} alt="" />
              ) : (
                <span className="ph" />
              )}
              <span style={{ minWidth: 0 }}>
                <b>${x.symbol}</b>
                <small>
                  {x.pool ? (
                    <a href={geckoTerminalUrl(x.pool)} target="_blank" rel="noopener noreferrer">
                      {price(x.priceThen)} → {price(x.priceNow)}
                    </a>
                  ) : (
                    `${price(x.priceThen)} → ${price(x.priceNow)}`
                  )}
                  {x.bornLate && ` · from ${date(x.startTs)}`}
                </small>
              </span>
            </div>
            <div className="num hide-sm">{usd(x.valueThen)}</div>
            <div className={`num ${x.valueNow >= x.valueThen ? 'up' : 'down'}`}>
              {usd(x.valueNow)}
              <small>{pct((x.valueNow / x.valueThen - 1) * 100)}</small>
            </div>
            <div className="num">
              {usd(x.ifStock)}
              <small className={x.ifStock - x.valueNow > 0 ? 'down' : 'up'}>
                {x.ifStock - x.valueNow > 0 ? `tax ${usd(x.ifStock - x.valueNow)}` : `beat by ${usd(x.valueNow - x.ifStock)}`}
              </small>
            </div>
          </div>
        ))}
      </div>

      <p className="note">
        How it works: today&apos;s coin balances are read from Solana. Each coin&apos;s price {r.days === 365 ? 'a year' : `${r.days} days`} ago
        (or on its first trading day, if it&apos;s younger) comes from its most liquid pool&apos;s daily candles on CoinGecko.
        The stock side puts that same dollar amount into {r.stock.ticker}, the {r.stock.name} xStock on Solana, on the same day,
        priced by CoinGecko. It assumes you held today&apos;s amounts the whole time. Stablecoins and SOL are left out.
        {r.skipped.length > 0 && ` Skipped: ${r.skipped.map((s) => `${s.symbol} (${s.reason})`).join(', ')}.`}
      </p>
    </>
  );
}
