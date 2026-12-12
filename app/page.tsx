import StartForm from '@/components/StartForm';

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>
          What did your bag <em>cost you?</em>
        </h1>
        <p>
          Your Degen Tax is the gap between your memecoins and the same money in stocks. Paste a Solana wallet. We read every long-tail coin in it from Solana, price its history with CoinGecko, and
          show what the same money would be worth today in tokenized stocks like Nvidia, Tesla or the S&amp;P&nbsp;500.
        </p>
        <div className="example">
          Example:
          <br />
          $400 into $BONKWIF → <b>$37</b>
          <br />
          Same $400 into NVDAx → $612
          <br />
          Degen Tax paid: <b>$575</b>
        </div>
      </section>
      <StartForm />
    </>
  );
}
