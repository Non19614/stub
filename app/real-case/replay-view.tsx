"use client";

import { useState } from "react";
import { FINISHED } from "../../lib/cases";
import { RATE_BPS, SELLER_BPS } from "../../lib/demo";
import { DOLLAR, dollars, lowestBid, replay, sameReturnBid, sum, units } from "../../lib/replay";

const { offer, paid } = FINISHED;
const OUTRIGHT = units(offer.amount);
const WAITED = sum(paid);
const SPLITS = [3_000, 5_000, 7_000];
const CENT = DOLLAR / 100n;
const day = (iso: string): string =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

const percent = (got: bigint, put: bigint): string => `${Math.round((Number(got) / Number(put) - 1) * 100)}%`;

/** How much more or less than another ending. */
function against(total: bigint, other: bigint, what: string): string {
  const cents = total / CENT - other / CENT;
  if (cents === 0n) return `the same as ${what}`;
  return `${dollars((cents < 0n ? -cents : cents) * CENT)} ${cents > 0n ? "more" : "less"} than ${what}`;
}

export function ReplayView() {
  const [cents, setCents] = useState(500);
  const [split, setSplit] = useState(SELLER_BPS);
  const bid = BigInt(cents) * CENT;
  const r = replay(bid, split, RATE_BPS, offer.day, paid);
  const fair = sameReturnBid(OUTRIGHT, split, RATE_BPS, offer.day, paid);
  const atFair = replay(fair, split, RATE_BPS, offer.day, paid);
  const low = lowestBid(OUTRIGHT, split, RATE_BPS, offer.day, paid);

  return (
    <>
      <section className="replay">
        <h2>Sold through Stub</h2>
        <p>Stub did not exist then, so nobody bid. Set the bid and the split yourself. Both are your assumptions.</p>
        <div className="set">
          <label>
            Your assumed bid: <b className="num">{dollars(bid)}</b>
            <input
              type="range"
              min={300}
              max={700}
              step={1}
              value={cents}
              onChange={(e) => setCents(Number(e.target.value))}
              aria-valuetext={dollars(bid)}
            />
          </label>
          <fieldset>
            <legend>Your share of the rest</legend>
            {SPLITS.map((s) => (
              <label key={s} data-on={s === split}>
                <input type="radio" name="split" checked={s === split} onChange={() => setSplit(s)} />
                <span className="num">{s / 100}%</span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className="ticket" data-stub="maybe">
          <div className="half cash">
            <p className="what">Cash at the sale</p>
            <p className="amount">
              <span className="num">{dollars(bid)}</span>
            </p>
            <p className="small">The bid you assumed</p>
          </div>
          <div className="half stub">
            <p className="what">Your stub, later</p>
            <p className="amount">
              <span className="num">+{dollars(r.stub)}</span>
            </p>
            <p className="small">From what the fund really paid</p>
          </div>
        </div>
        <p className="total" aria-live="polite">
          <b>
            <span className="num">{dollars(r.total)}</span> in all.
          </b>{" "}
          That is {against(r.total, OUTRIGHT, "selling outright")}, and {against(r.total, WAITED, "waiting")}.
        </p>
      </section>

      <section>
        <h2>Who got what, and when</h2>
        <table className="count">
          <thead>
            <tr>
              <th scope="col">The fund paid</th>
              <th scope="col">Amount</th>
              <th scope="col">To the buyer</th>
              <th scope="col">To your stub</th>
              <th scope="col">Source</th>
            </tr>
          </thead>
          <tbody>
            {r.rows.map((row, i) => (
              <tr key={row.day}>
                <th scope="row">{day(row.day)}</th>
                <td data-label="Amount" className="num">
                  {dollars(row.paid)}
                </td>
                <td data-label="To the buyer" className="num">
                  {dollars(row.buyer)}
                </td>
                <td data-label="To your stub" className="num">
                  {dollars(row.seller)}
                </td>
                <td data-label="Source" className="links">
                  <a href={paid[i]!.source} rel="noreferrer">
                    Filing
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small after">
          The buyer is first repaid their bid, with {RATE_BPS / 100}% interest a year. We count interest from{" "}
          {day(offer.day)}, the date of the fund&apos;s letter about the offer, because we found no closing date. Amounts are
          rounded down.
        </p>
      </section>

      <section data-fair={dollars(fair)}>
        <h2>What would make a buyer say yes?</h2>
        <p className="intro">A price at which they earn the same as by buying outright. With your split, that is {dollars(fair)}.</p>
        <table className="count">
          <thead>
            <tr>
              <th scope="col">For one share</th>
              <th scope="col">Bought outright</th>
              <th scope="col">Bought through Stub</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ["The buyer pays", dollars(OUTRIGHT), dollars(fair)],
                ["The buyer gets back", dollars(WAITED), dollars(atFair.buyer)],
                ["The buyer's return", percent(WAITED, OUTRIGHT), percent(atFair.buyer, fair)],
                ["The seller ends with", dollars(OUTRIGHT), dollars(atFair.total)],
              ] as const
            ).map(([what, a, b]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                <td data-label="Bought outright" className="num">
                  {a}
                </td>
                <td data-label="Bought through Stub" className="num">
                  <b>{b}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small after">
          The buyer has {dollars(OUTRIGHT - fair)} less at risk. The catch: the seller gets that much less on day one, and only
          comes out ahead if the fund pays well. This is one fund with a good ending, worked out afterwards.
        </p>
      </section>

      <section className="problem">
        <h2>Stub makes no extra money. It shares it differently.</h2>
        <div className="facts">
          <p>
            A bid of <b className="num">{dollars(low)}</b> would have been enough to match selling outright. Anything higher
            beats it.
          </p>
          <p>
            But a buyer who gives you part of the upside may well bid less. With your numbers they pay{" "}
            <span className="num">{dollars(bid)}</span> and get <span className="num">{dollars(r.buyer)}</span>. Buying
            outright, they would have paid <span className="num">{dollars(OUTRIGHT)}</span> and got{" "}
            <span className="num">{dollars(WAITED)}</span>.
          </p>
        </div>
      </section>
    </>
  );
}
