import StartForm from '@/components/StartForm';
import Squiggle from '@/components/Squiggle';
import { getStockMarkets, type StockMarket } from '@/lib/coingecko';
import { STOCKS } from '@/lib/stocks';

export const revalidate = 900;

const FAQ = [
  {
    q: 'Do I have to connect my wallet?',
    a: "No. Pasting any Solana address works. Connecting Phantom only fills the address in for you. Nothing is ever signed or sent.",
  },
  {
    q: 'Where does the data come from?',
    a: "Balances are read straight from Solana. Coin prices, their history and the stock prices all come from CoinGecko's API.",
  },
  {
    q: 'What counts as my bag?',
    a: 'Every coin in the wallet worth $1 or more, up to the 12 biggest. Stablecoins and SOL are left out, because they are not the bet.',
  },
  {
    q: 'Does it know when I actually bought?',
    a: "Not yet. It assumes you held today's amounts for the whole period you pick. Use one-coin mode if you know exactly what you paid in.",
  },
  {
    q: 'What are xStocks?',
    a: 'Tokenized versions of real stocks like Nvidia, Tesla and the S&P 500 that trade on Solana. They are what your bag gets measured against.',
  },
];

export default async function Home() {
  let markets: Record<string, StockMarket> = {};
  try {
    markets = await getStockMarkets(STOCKS.map((s) => s.id));
  } catch {
    markets = {};
  }

  const tickers = STOCKS.flatMap((s) => {
    const m = markets[s.id];
    return m?.price != null ? [{ ticker: s.ticker, image: m.image, price: m.price, change: m.change30d }] : [];
  });

  return (
    <>
      <section className="hero">
        <div className="status">
          <span className="mark" aria-hidden="true">
            %
          </span>
          <div>
            <b>Degen Tax</b>
            <span>
              <i className="dot" /> Your Solana bag vs. the stock market
            </span>
          </div>
        </div>
        <h1 className="big">
          What did your bag <Squiggle>cost you?</Squiggle>
        </h1>
        <p className="lede">
          Paste a wallet. We read every coin in it, price its history, and show what the same money would be worth today in
          Nvidia, Tesla or the S&amp;P&nbsp;500. The gap is your Degen Tax.
        </p>
        <StartForm />

        <div className="example" aria-label="Example bill">
          <span className="example-tag">Sample bill · made-up numbers</span>
          <div className="example-top">
            <span>Sample wallet · 90 days</span>
            <span>vs NVDAx</span>
          </div>
          <h3>Degen Tax paid.</h3>
          <div className="amt">$575.20</div>
          <div className="example-rows">
            <div className="example-row">
              <span>$BONK</span>
              <span>$400 → <b>$37</b> · NVDAx $612</span>
            </div>
            <div className="example-row">
              <span>$WIF</span>
              <span>$250 → <b>$181</b> · NVDAx $383</span>
            </div>
          </div>
        </div>
      </section>

      {tickers.length > 0 && (
        <div className="ticker" aria-label="Live xStock prices from CoinGecko">
          <div className="ticker-track">
            {[...tickers, ...tickers].map((s, i) => (
              <span className="tick" key={i} aria-hidden={i >= tickers.length ? true : undefined}>
                {s.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.image} alt="" />
                )}
                <b>{s.ticker}</b>${s.price.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                {s.change != null && <span className={s.change >= 0 ? 'up' : 'down'}>{`${s.change >= 0 ? '+' : ''}${s.change.toFixed(1)}%`}</span>}
              </span>
            ))}
          </div>
        </div>
      )}

      <section className="section">
        <div className="section-head">
          <h2>How your bill gets made</h2>
          <p>Four steps, all live data, about ten seconds.</p>
        </div>
        <div className="cards">
          <div className="card">
            <span className="tag">Solana</span>
            <h3>Reads your wallet</h3>
            <p>Every token account the address holds, classic and Token-2022. NFTs, dust, stablecoins and SOL get left out.</p>
          </div>
          <div className="card">
            <span className="tag">CoinGecko on-chain</span>
            <h3>Prices every coin back then</h3>
            <p>Each coin&apos;s most liquid pool gives its price on the day your period starts, or on its first trading day if it&apos;s younger.</p>
          </div>
          <div className="card">
            <span className="tag">xStocks</span>
            <h3>Runs the what-if</h3>
            <p>The same dollars go into the stock you pick on the same day, then get marked to today&apos;s price.</p>
          </div>
          <div className="card">
            <span className="tag red">The bill</span>
            <h3>Hands you the damage</h3>
            <p>Your Degen Tax, coin by coin, plus a card to post on X. If your coins won, you get the refund instead.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Your bag is up against these</h2>
          <p>Tokenized stocks on Solana, priced live. Pick any of them on the form. Data by CoinGecko API.</p>
        </div>
        <div className="rows">
          {STOCKS.map((s) => {
            const m = markets[s.id];
            const ch = m?.change30d ?? null;
            return (
              <a key={s.id} className="row" href={`https://www.coingecko.com/en/coins/${s.id}`} target="_blank" rel="noopener noreferrer">
                {m?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="av" src={m.image} alt="" />
                ) : (
                  <span className="av">{s.ticker.slice(0, 2)}</span>
                )}
                <span className="row-main">
                  <b>{s.name}</b>
                  <small>{s.ticker} · xStock on Solana</small>
                </span>
                <span className="row-end">
                  {m?.price != null ? `$${m.price.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : '—'}
                  <small className={ch == null ? '' : ch >= 0 ? 'up' : 'down'}>
                    {ch == null ? '30d —' : `${ch >= 0 ? '+' : ''}${ch.toFixed(1)}% 30d`}
                  </small>
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Questions</h2>
        </div>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
