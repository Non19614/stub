import type { Metadata } from "next";
import Link from "next/link";
import { ALL, CAREFUL, FUNDS, MORE, made, percent, sumOf, type RealFund } from "../../lib/funds";
import { Ten } from "./ten";

export const metadata: Metadata = {
  title: "Is 70% a fair price? 23 real funds",
  description: "What 23 real funds said a share was worth, what they then paid, and what Stub's sellers and lenders would have ended with.",
};
const DOCS = "https://github.com/Non19614/stub/blob/main/docs/measure";
const MOODY = "https://www.sec.gov/Archives/edgar/data/1615222/000199937126007167/0001999371-26-007167-index.htm";
const REALMARK = "https://www.sec.gov/Archives/edgar/data/790067/000109991017000028/realmarkv_10k.htm";

const ROWS: { name: string; more: string; funds: readonly RealFund[] }[] = [
  { name: "First test, ten funds", more: "Failed at 70%. Lenders lost in all, and on more than one in four", funds: FUNDS },
  { name: "Second test, 13 other funds", more: "Inside the same limits at 70%", funds: MORE },
  { name: "All 23", more: "Both tests together", funds: ALL },
  { name: "Without BRIX", more: "One fund paid more than twice what it had said", funds: CAREFUL },
];

function Lenders({ funds, pay }: { funds: readonly RealFund[]; pay: number }) {
  const s = sumOf(funds, { pay, share: 50 });
  return (
    <td data-label={`Lenders, at ${pay}%`} data-loss={s.lenders < 0n}>
      <b className="num">{percent(made(s))}</b>
      <span className="small">
        Lose on {s.losing} of {s.count}
      </span>
    </td>
  );
}

export default function Page() {
  const at70 = { pay: 70, share: 50 };
  return (
    <>
      <h1>
        Is 70% a fair price?
        <br />
        For lenders, about break-even.
      </h1>
      <p className="lead">
        Across 23 real funds that closed, lenders make {percent(made(sumOf(ALL, at70))).slice(1)} in all, or{" "}
        {percent(made(sumOf(CAREFUL, at70))).slice(1)} without one unusual fund. That is before interest, and some payments took years.
      </p>
      <section>
        <h2>Two tests</h2>
        <p className="intro">What the lenders would have made or lost, if the pool paid 70% or 60% of what each fund said.</p>
        <table className="count">
          <thead>
            <tr>
              <th scope="col">Funds</th>
              <th scope="col">At 70%, ours</th>
              <th scope="col">At 60%</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.name}>
                <th scope="row">
                  <b>{r.name}</b>
                  <span className="small">{r.more}</span>
                </th>
                <Lenders funds={r.funds} pay={70} />
                <Lenders funds={r.funds} pay={60} />
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small">
          Before interest, and before the wait. Making 1.7% over several years is a poor return: at 70%, the interest would have to pay the lenders.
        </p>
        <p className="small">We worked out 60% after seeing the results, so it is not a test we passed.</p>
      </section>
      <section>
        <h2>Which price suits whom</h2>
        <div className="locked">
          <article>
            <h3>70% is kinder to sellers</h3>
            <p>7.00 today for shares said to be worth 10.00. This is what our own pool pays.</p>
          </article>
          <article>
            <h3>60% pays lenders better</h3>
            <p>6.00 today. Lenders make more, and still lose on four of the 23: no price saves them from a fund that pays almost nothing.</p>
          </article>
        </div>
        <p className="links">
          <Link href="/issuers">Whoever opens the pool chooses. Open one</Link>
        </p>
      </section>
      <section>
        <Ten />
      </section>
      <section>
        <h2>How we tested it</h2>
        <div className="locked">
          <article>
            <h3>Two funds that change the answer</h3>
            <p>
              <b>BRIX REIT</b> had cut its value to $0.32 in the pandemic, and then paid $0.74. The first test left it out as still paying. That was
              our mistake: it made its last payment in April 2022. It lifts every total, so we show them without it too.
            </p>
            <p>
              <b>Moody National REIT II</b> counts as zero. It said $17.25, later expected to pay about nothing, and none of its filings shows a payment. It <a href={MOODY}>stopped reporting</a> in March 2026.
            </p>
          </article>
          <article>
            <h3>What it cannot tell you</h3>
            <p>
              <b>One bad fund could not be counted.</b> <a href={REALMARK}>Realmark V</a> expected to pay its holders nothing, and we found no value it had stated.
              As a total loss it takes 6.7% down to 2.2%. Without BRIX as well, lenders lose 2.7%.
            </p>
            <p>Guggenheim&apos;s total runs to May 2025. A last small payment may be missing.</p>
            <p>We did not find every fund that fits. 22 of the 23 owned buildings or property loans, and one lent to companies. No such sale happened.</p>
          </article>
          <article>
            <h3>The rules, and what they prove</h3>
            <p>
              A test fails if lenders lose on more than one fund in four, or lose in all. We wrote each rule before looking up its funds. GitHub cannot
              prove that: each rule was published together with its result.
            </p>
            <p className="small links">
              <a href={`${DOCS}/ten-funds.md`}>The first rule</a>
              <a href={`${DOCS}/guarantee.md`}>The second rule</a>
            </p>
          </article>
          <article>
            <h3>Why there was a second test</h3>
            <p>
              After the first one failed, we tried an idea: the fund locks cash that covers the lenders first. On the 13 new funds it helped, 20.3% against
              17.1%, but 70% was inside the limits without it. So we did not build it.
            </p>
            <p className="small links">
              <Link href="/real-case">One of these funds, payment by payment</Link>
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
