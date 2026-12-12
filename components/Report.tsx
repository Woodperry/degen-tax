import Link from 'next/link';
import type { Result } from '@/lib/compare';
import { date, pct, price, usd } from '@/lib/format';
import { PERIODS, STOCKS } from '@/lib/stocks';
import { geckoTerminalUrl } from '@/lib/coingecko';
import ShareBar from './ShareBar';

type Props = {
  result: Result;
  basePath: string;
  keep?: string;
  taxpayer: string; // "Wallet 7xKX…w9Qp" / "$500 in $BONK"
  cardUrl: string;
};

function periodName(days: number) {
  return days === 365 ? 'The last year' : `The last ${days} days`;
}

export default function Report({ result: r, basePath, keep = '', taxpayer, cardUrl }: Props) {
  const link = (days: number, vs: string) => `${basePath}?${keep ? keep + '&' : ''}days=${days}&vs=${vs}`;
  const tax = r.totals.degenTax;
  const tone = Math.abs(tax) < 1 ? 'even' : tax > 0 ? 'loss' : 'win';
  const anyLate = r.rows.some((x) => x.bornLate);
  const caseNo = `DT-${Math.abs(Math.round(r.totals.valueThen * 7919 + r.days * 31)).toString(36).toUpperCase().slice(0, 6)}`;

  if (!r.rows.length) {
    return (
      <div className="sheet">
        <div className="empty">
          <h2>Nothing to assess</h2>
          <p>
            This wallet holds no coins worth $1 or more that CoinGecko can price back to the start of the period. Stablecoins
            and SOL are exempt.
            {r.skipped.length > 0 && ` Set aside: ${r.skipped.map((s) => `${s.symbol} (${s.reason})`).join(', ')}.`}
          </p>
          <Link className="file" href="/">
            File a different return
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <article className="sheet">
        <div className="sheet-head">
          <div className="formno">
            <b>DT-9</b>
            <span>Notice</span>
          </div>
          <div className="sheet-title">
            <h1>{tone === 'loss' ? 'Notice of degen tax assessed' : tone === 'win' ? 'Notice of refund' : 'Notice of no change'}</h1>
            <p>
              {tone === 'loss'
                ? `Your coins did worse than ${r.stock.name} would have. The difference is due below.`
                : tone === 'win'
                  ? `Your coins beat ${r.stock.name}. Wall Street owes you the difference below.`
                  : `Your coins and ${r.stock.name} ended up level.`}
            </p>
          </div>
          <div className="year">
            <small>Case</small>
            <b style={{ fontSize: 18 }}>{caseNo}</b>
          </div>
        </div>

        <div className="notice-meta">
          <div>
            <small>Taxpayer</small>
            <span>{taxpayer}</span>
          </div>
          <div>
            <small>Assessment period</small>
            <span>{periodName(r.days)}</span>
          </div>
          <div>
            <small>Compared with</small>
            <span>
              {r.stock.name} ({r.stock.ticker})
            </span>
          </div>
        </div>

        <div className={`due ${tone}`}>
          <small>{tone === 'win' ? 'Refund owed to you' : 'Total degen tax due'}</small>
          <div className="amt">{usd(Math.abs(tax))}</div>
          <p>
            {anyLate ? 'From each coin’s first trading day in the period' : `Since ${date(r.periodStart)}`}, your coins went from{' '}
            <b>{usd(r.totals.valueThen)}</b> to <b>{usd(r.totals.valueNow)}</b> ({pct(r.totals.bagChangePct)}). The same money in{' '}
            {r.stock.ticker} ({pct(r.stockChangePct)}) would be <b>{usd(r.totals.ifStock)}</b>.
          </p>
          <div className="stamp" aria-hidden="true">
            {tone === 'loss' ? 'PAID' : tone === 'win' ? 'REFUND' : 'EVEN'}
            <small>{tone === 'loss' ? 'IN FULL, BY YOU' : tone === 'win' ? 'APPROVED' : 'NO CHANGE'}</small>
          </div>
        </div>

        <table className="ledger">
          <thead>
            <tr>
              <th className="lineno">Line</th>
              <th>Coin</th>
              <th className="n hide-sm">Put in</th>
              <th className="n">Worth now</th>
              <th className="n">In {r.stock.ticker}</th>
            </tr>
          </thead>
          <tbody>
            {r.rows.map((x, i) => {
              const owed = x.ifStock - x.valueNow;
              return (
                <tr key={x.mint}>
                  <td className="lineno">{i + 1}</td>
                  <td>
                    <div className="coin">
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
                              {price(x.priceThen)} to {price(x.priceNow)}
                            </a>
                          ) : (
                            `${price(x.priceThen)} to ${price(x.priceNow)}`
                          )}
                          {x.bornLate && `, from ${date(x.startTs)}`}
                        </small>
                      </span>
                    </div>
                  </td>
                  <td className="n hide-sm">{usd(x.valueThen)}</td>
                  <td className="n">
                    {usd(x.valueNow)}
                    <small className={x.valueNow >= x.valueThen ? 'saved' : 'owed'}>{pct((x.valueNow / x.valueThen - 1) * 100)}</small>
                  </td>
                  <td className="n">
                    {usd(x.ifStock)}
                    <small className={owed > 0 ? 'owed' : 'saved'}>{owed > 0 ? `tax ${usd(owed)}` : `refund ${usd(-owed)}`}</small>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td />
              <td>Total</td>
              <td className="n hide-sm">{usd(r.totals.valueThen)}</td>
              <td className="n">{usd(r.totals.valueNow)}</td>
              <td className="n">{usd(r.totals.ifStock)}</td>
            </tr>
          </tfoot>
        </table>

        <div className="amend">
          <div>
            <span className="lbl">Amend the period</span>
            <div className="opts">
              {PERIODS.map((d) => (
                <Link key={d} className="opt" href={link(d, r.stock.id)} aria-current={d === r.days ? 'true' : undefined}>
                  <i aria-hidden="true">{d === r.days ? 'X' : ''}</i>
                  {d === 365 ? '1 year' : `${d} days`}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <span className="lbl">Compare with a different stock</span>
            <div className="opts">
              {STOCKS.map((s) => (
                <Link key={s.id} className="opt" href={link(r.days, s.id)} aria-current={s.id === r.stock.id ? 'true' : undefined}>
                  <i aria-hidden="true">{s.id === r.stock.id ? 'X' : ''}</i>
                  {s.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </article>

      <ShareBar tone={tone} amount={usd(Math.abs(tax))} ticker={r.stock.ticker} />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cardimg" src={cardUrl} alt="Your shareable Degen Tax card" width={1200} height={630} />

      <p className="fine">
        How this is worked out: today&apos;s coin balances are read from Solana. Each coin&apos;s price at the start of the period,
        or on its first trading day if it&apos;s younger, comes from its most liquid pool&apos;s daily candles on CoinGecko. The
        same dollars go into {r.stock.ticker}, the {r.stock.name} xStock on Solana, on the same day, priced by CoinGecko. It
        assumes you held today&apos;s amounts the whole time. Stablecoins and SOL are exempt.
        {r.skipped.length > 0 && ` Set aside: ${r.skipped.map((s) => `${s.symbol} (${s.reason})`).join(', ')}.`}
      </p>
    </>
  );
}
