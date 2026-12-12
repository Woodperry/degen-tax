import StartForm from '@/components/StartForm';

export default function Home() {
  return (
    <>
      <StartForm />
      <section className="sample">
        <div>
          <h2>What you get back</h2>
          <p>
            A stamped assessment. Every coin gets a line, priced on the day your period started, next to the same dollars
            in Nvidia, Tesla, the S&amp;P 500 or another xStock. The gap at the bottom is your Degen Tax.
          </p>
        </div>
        <div>
          <h2>If your coins won</h2>
          <p>
            You get a refund stamp instead, and the bill tells you how far you beat Wall Street. Either way there&apos;s a card
            to post on X, so your followers can file theirs.
          </p>
        </div>
      </section>
    </>
  );
}
