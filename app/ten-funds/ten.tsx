"use client";

import { useState } from "react";
import { ALL, CAREFUL, FUNDS, MORE, near, kept, made, outcome, percent, sellersSay, sumOf } from "../../lib/funds";
import { OWN_CHOICES, OWN_FIRST, type Chosen } from "../../lib/own";
import { Slider } from "../slider";

const signed = (n: bigint): string => (n < 0n ? `−${near(n)}` : `+${near(n)}`);

const SETS = [
  ["All 23", ALL],
  ["Without BRIX", CAREFUL],
  ["The first ten", FUNDS],
  ["The 13 new", MORE],
] as const;

export function Ten() {
  const [c, setC] = useState<Chosen>(OWN_FIRST);
  const [at, setAt] = useState(0);
  const funds = SETS[at]![1];
  const s = sumOf(funds, c);
  return (
    <>
      <div className="locked">
        <article>
          <h2>Try other terms on the same funds</h2>
          <div className="set one">
            <Slider name="Paid at once, of what the fund says" value={c.pay} range={OWN_CHOICES.pay} show={`${c.pay}%`} set={(pay) => setC({ ...c, pay })} />
            <Slider name="The seller's share of the rest" value={c.share} range={OWN_CHOICES.share} show={`${c.share}%`} set={(share) => setC({ ...c, share })} />
            <fieldset>
              <legend>Which funds</legend>
              {SETS.map(([name], i) => (
                <label key={name} data-on={i === at}>
                  <input type="radio" name="funds" checked={i === at} onChange={() => setAt(i)} />
                  {name}
                </label>
              ))}
            </fieldset>
          </div>
        </article>
        <article className="result">
          <h2>The lenders, in all</h2>
          <p className="figure" role="status">
            <span className="num">{percent(made(s))}</span> {s.lenders < 0n ? "lost" : "made"}, of what they paid
          </p>
          <dl>
            <div>
              <dt>Funds they lose on</dt>
              <dd>
                {s.losing} of {s.count}
              </dd>
            </div>
            <div>
              <dt>Sellers end with</dt>
              <dd className="num">{near(s.seller)}</dd>
            </div>
            <div>
              <dt>Had they all waited</dt>
              <dd className="num">{near(s.waited)}</dd>
            </div>
          </dl>
          <p className="small">
            {sellersSay(s)}{" "}
            USDC, before interest and before the wait.
          </p>
        </article>
      </div>
      <section>
        <h2>Fund by fund</h2>
        <p className="intro">One sale each, of shares that the fund said were worth 10.00.</p>
        <table className="count">
          <thead>
            <tr>
              <th scope="col">Fund</th>
              <th scope="col">It said</th>
              <th scope="col">It paid</th>
              <th scope="col">Waited</th>
              <th scope="col">Sold to Stub</th>
              <th scope="col">Lenders</th>
            </tr>
          </thead>
          <tbody>
            {funds.map((f) => {
              const o = outcome(f, c);
              return (
                <tr key={f.name}>
                  <th scope="row">
                    <b>{f.name}</b>
                    <span className="small">Paid {(Number(kept(f)) / 10_000_000).toFixed(0)}% of what it said</span>
                  </th>
                  <td data-label="It said" className="num">
                    <a href={f.saidSource}>${f.said}</a>
                  </td>
                  <td data-label="It paid" className="num">
                    <a href={f.paidSources.at(-1)}>${Number(f.paid).toFixed(2)}</a>
                  </td>
                  <td data-label="Waited" className="num">
                    {near(o.waited)}
                  </td>
                  <td data-label="Sold to Stub" className="num">
                    {near(o.seller)}
                  </td>
                  <td data-label="Lenders" className="num" data-loss={o.lenders < 0n}>
                    {signed(o.lenders)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="small">
          The first two columns are dollars for one share, and link to the filing. Where a fund paid in several parts, every filing is in{" "}
          <a href="https://github.com/Non19614/stub/blob/main/lib/funds.ts">our data file</a>.
        </p>
      </section>
    </>
  );
}
