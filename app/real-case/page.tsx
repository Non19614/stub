import type { Metadata } from "next";
import Link from "next/link";
import { FAILED, FINISHED, UNFINISHED } from "../../lib/cases";
import { dollars, sum, units } from "../../lib/replay";
import { day } from "../../lib/stuck-view";
import { ReplayView } from "./replay-view";

export const metadata: Metadata = {
  title: "What really happened to one fund",
  description: "A real fund that paid its holders back, replayed three ways: waited, sold outright, sold through Stub.",
};

const Filing = ({ href, children }: { href: string; children: string }) => (
  <a href={href} rel="noreferrer">
    {children}
  </a>
);

export default function Page() {
  const { offer, paid } = FINISHED;
  return (
    <>
      <h1>
        One real fund.
        <br />
        Three endings.
      </h1>
      <p className="lead">
        {FINISHED.fund} was {FINISHED.what}. It sold them all and paid its holders. Amounts are for one share.
      </p>
      <div className="locked">
        <article>
          <h2>Waited</h2>
          <p className="figure">
            <span className="num">{dollars(sum(paid))}</span> in {paid.length} payments
          </p>
          <p className="small">
            From {day(paid[0]!.day)} to {day(paid.at(-1)!.day)}. Then the shares were cancelled.
          </p>
          <p className="small links">
            {paid.map((p, i) => (
              <Filing key={p.day} href={p.source}>{`Payment ${i + 1}`}</Filing>
            ))}
          </p>
        </article>
        <article>
          <h2>Sold outright</h2>
          <p className="figure">
            <span className="num">{dollars(units(offer.amount))}</span> in cash, and nothing later
          </p>
          <p className="small">
            {offer.by} offered this. The fund told holders about it in a letter dated {day(offer.day)}.
          </p>
          <p className="small links">
            <Filing href={offer.source}>The letter</Filing>
          </p>
        </article>
      </div>

      <ReplayView />

      <section>
        <h2>Two that have not gone so well</h2>
        <div className="locked">
          <article>
            <h2>Still waiting</h2>
            <p>
              {UNFINISHED.offer.by} bought shares of {UNFINISHED.fund} at{" "}
              <span className="num">{dollars(units(UNFINISHED.offer.amount))}</span>. That offer closed on{" "}
              {day(UNFINISHED.offer.day)}.
            </p>
            <p>
              Since then the fund has declared <span className="num">{dollars(sum(UNFINISHED.paid))}</span> of
              return-of-capital payouts. A stub sold at that price would have been paid <b>nothing so far</b>.
            </p>
            <p className="small">Small monthly dividends are not counted. Checked on 24 December 2026.</p>
            <p className="small links">
              <Filing href={UNFINISHED.offer.source}>The offer</Filing>{" "}
              {UNFINISHED.paid.map((p, i) => (
                <Filing key={p.day} href={p.source}>{`Payout ${i + 1}`}</Filing>
              ))}
            </p>
          </article>
          <article>
            <h2>Shares cancelled</h2>
            <p>
              {FAILED.offer.by} offered <span className="num">{dollars(units(FAILED.offer.amount))}</span> for shares of{" "}
              {FAILED.fund} until {day(FAILED.offer.day)}. The fund went bankrupt, and on {day(FAILED.ended.day)} the shares
              were cancelled.
            </p>
            <p>
              Holders got a right to a possible later payment, of at most{" "}
              <span className="num">{dollars(units(FAILED.ended.mostLater))}</span>. We could not confirm that anything was
              paid.
            </p>
            <p className="small">
              Had it paid nothing, a stub would be worth nothing. The seller would keep the cash, and the buyer would lose.
            </p>
            <p className="small links">
              <Filing href={FAILED.offer.source}>The offer</Filing> <Filing href={FAILED.ended.source}>The ending</Filing>
            </p>
          </article>
        </div>
        <p className="small after">
          We chose these funds because their offers and payouts are published. They are not on Stellar, the first one was not
          private credit, and three funds prove nothing about the next one.
        </p>
      </section>
      <section>
        <Link href="/ten-funds" className="go">
          See ten real funds
        </Link>
      </section>
    </>
  );
}
