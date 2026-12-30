"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { UNIT, money } from "../../lib/demo";
import { GIFT, HAS_STUCK, LOWER, OFFERS, STUCK, askedFor, paysOf, readBought, readPool, worth, type Bought, type Offer, type PoolView } from "../../lib/pool";
import { ALL, CAREFUL, made, percent, sumOf } from "../../lib/funds";
import { readRules, type Rules } from "../../lib/quarterly";
import { inTime, useClock } from "../clock";
import { SAY } from "../flow";
import { Progress, Transactions, useSteps, type Plan } from "../steps";
import * as me from "../wallet";

const step = (key: string, todo: string, doing: string, done: string): Plan => ({ key, todo, doing, done });
const STEP = {
  usdc: step("usdc", "Get 10 test USDC", "Getting 10 test USDC", "You got 10 test USDC"),
  lend: step("lend", "Put it in the pool", "Putting it in the pool", "Your 10 USDC is in the pool, and in Blend"),
  leave: step("leave", "Take your money out", "Taking your money out", "Your money left Blend and reached your wallet"),
  collect: step("collect", "Collect from the fund", "Collecting from the fund", "The fund paid the pool, and Blend has the cash"),
};
/** What lenders would have made on real funds, if the pool paid this: every one, and all but BRIX. */
const tested = (pay: number): [string, string] => {
  const at = { pay, share: 50 };
  return [percent(made(sumOf(ALL, at))), percent(made(sumOf(CAREFUL, at)))];
};
const nameOf = (o: Offer): { title: string; more: string } =>
  o.kind === "steady"
    ? { title: "Pays 96%", more: "For funds that pay on time. Less to gain, and to lose" }
    : { title: `Pays ${paysOf(o)}%`, more: o === LOWER ? "For stuck funds. Better for lenders" : "For stuck funds. Kinder to sellers" };
/** Six decimals: a few minutes of interest on ten dollars is a very small number. */
const fine = (n: bigint): string => (Number(n) / Number(UNIT)).toFixed(6);

export function Lend() {
  const steps = useSteps();
  const { plan, run, press, busy } = steps;
  const [offer, setOffer] = useState<Offer>(OFFERS[0]!);
  const [pool, setPool] = useState<PoolView | null>(null);
  const [bought, setBought] = useState<Bought[]>([]);
  const [mine, setMine] = useState(0n);
  const [rules, setRules] = useState<Rules | null>(null);
  const [failed, setFailed] = useState(false);
  const now = useClock();
  const shown = useRef(offer);

  const refresh = useCallback(async () => {
    try {
      const p = await readPool(offer);
      const [b, m] = await Promise.all([readBought(offer, p.sales, 6), me.myUnits(offer)]);
      if (shown.current !== offer) return; // the visitor has turned to the other pool
      setPool(p);
      setBought(b);
      setMine(m);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [offer]);
  useEffect(() => {
    me.resume("sale"); // the wallet this visitor used last
    void refresh();
    if (offer.kind === "steady") readRules(offer.fund).then(setRules, () => {});
    const t = setInterval(() => void refresh(), 8_000);
    return () => clearInterval(t);
  }, [refresh, offer]);

  // A link may ask for one of the pools.
  useEffect(() => {
    const asked = askedFor(window.location.search);
    if (!asked) return;
    shown.current = asked;
    setOffer(asked);
  }, []);

  function turn(o: Offer): void {
    shown.current = o;
    steps.clear();
    setOffer(o);
    setPool(null);
    setBought([]);
    setMine(0n);
  }

  const lend = () =>
    press(async () => {
      plan([SAY.shares, STEP.usdc, STEP.lend]);
      await run(SAY.shares, () => me.getReady(false));
      await run(STEP.usdc, me.getUsdc);
      await run(STEP.lend, () => me.lend(offer, GIFT));
      await refresh();
    });
  const leave = () =>
    press(async () => {
      plan([STEP.leave]);
      const [p, units] = await Promise.all([readPool(offer), me.myUnits(offer)]);
      // The contract's own figure, less Blend's last digits.
      const least = worth(p, units) - 100n;
      await run(STEP.leave, () => me.leave(offer, units, least > 0n ? least : 0n));
      await refresh();
    });
  const collect = (id: number) =>
    press(async () => {
      plan([STEP.collect]);
      if (!me.address()) await me.getReady(false);
      await run(STEP.collect, () => me.collectForPool(offer.pool, id));
      await refresh();
    });

  // The other fund pays when a visitor says so, or after a while, and our server collects then.
  const can = offer.kind === "steady" && rules !== null && now > 0 && inTime(rules, now).can;
  const all = pool ? pool.inBlend + pool.low : 0n;
  /** What joining now costs until the fund has paid for the shares that wait. */
  const start = pool && pool.units > 0n ? GIFT - worth(pool, (GIFT * pool.units) / (pool.inBlend + pool.high)) : 0n;
  const working = steps.now.length > 0 || steps.error !== "";

  return (
    <div data-busy={busy !== ""} data-units={String(mine)} data-offer={paysOf(offer)}>
      <h1>
        Be the buyer
        <br />
        who is always there.
      </h1>
      {HAS_STUCK && <Why />}
      {OFFERS.length > 1 && (
        <fieldset className="ways pools">
          <legend>Choose a pool</legend>
          {OFFERS.map((o) => (
            <label key={o.pool} data-on={offer === o}>
              <input type="radio" name="offer" checked={offer === o} onChange={() => turn(o)} disabled={busy !== ""} />
              <b>{nameOf(o).title}</b>
              <span>{nameOf(o).more}</span>
            </label>
          ))}
        </fieldset>
      )}
      {failed && !pool && <p className="lead" role="status">The testnet did not answer. Trying again.</p>}
      <div className="locked">
        <article>
          <h2>The {paysOf(offer)}% pool</h2>
          <p className="figure">
            <span className="num">{pool ? money(all) : "…"}</span> test USDC, now
          </p>
          <dl>
            <div>
              <dt>Lent out in Blend</dt>
              <dd className="num">{pool ? money(pool.inBlend) : "…"}</dd>
            </div>
            <div>
              <dt>Paid for shares that wait</dt>
              <dd className="num">{pool ? money(pool.cost) : "…"}</dd>
            </div>
            <div>
              <dt>What the fund says they are worth</dt>
              <dd className="num">{pool ? money(pool.face) : "…"}</dd>
            </div>
            <div>
              <dt>Sales bought</dt>
              <dd className="num">{pool ? pool.sales : "…"}</dd>
            </div>
          </dl>
          <p className="links">
            <a href={`https://stellar.expert/explorer/testnet/contract/${offer.pool}`} target="_blank" rel="noreferrer">
              The contract
            </a>
            <Link href={`/now?pays=${paysOf(offer)}`}>Sell to it</Link>
          </p>
          {offer === LOWER && <p className="small">Sellers get more from the 70% pool, so this one buys less often. Until it does, its cash only earns in Blend.</p>}
        </article>
        <article>
          <h2>Your part</h2>
          <p className="figure">
            <span className="num" data-mine>
              {pool ? (mine > 0n ? fine(worth(pool, mine)) : "0.00") : "…"}
            </span>{" "}
            test USDC
          </p>
          {working ? (
            <Progress steps={steps} />
          ) : (
            <>
              <button className="main" onClick={() => void lend()} disabled={busy !== ""}>
                {busy || `Put ${mine > 0n ? "in 10 more" : "10 test USDC in"}`}
              </button>
              {mine > 0n && (
                <button onClick={() => void leave()} disabled={busy !== ""}>
                  Take it all out
                </button>
              )}
            </>
          )}
          <p className="small">
            {start > 1_000n
              ? `Your part starts ${fine(start)} lower: you also pay for the gain on shares that wait. It comes back if the fund pays all it said. `
              : ""}
            A test wallet and the 10 USDC are made for you.
          </p>
        </article>
      </div>
      <Transactions steps={steps} />
      {bought.length > 0 && (
        <section>
          <h2>What it bought last</h2>
          <table className="count">
            <thead>
              <tr>
                <th scope="col">Sale</th>
                <th scope="col">Shares that wait</th>
                <th scope="col">Came back</th>
                <th scope="col">Now</th>
              </tr>
            </thead>
            <tbody>
              {bought.map((b) => (
                <tr key={b.id}>
                  <th scope="row">
                    <Link href={`/sale/${b.id}`}>Sale {b.id}</Link>
                  </th>
                  <td data-label="Shares that wait" className="num">
                    {String(b.waits / UNIT)}
                  </td>
                  <td data-label="Came back" className="num">
                    {money(b.back)}
                  </td>
                  <td data-label="Now">
                    {b.waits === 0n ? (
                      "Finished"
                    ) : can ? (
                      <button onClick={() => void collect(b.id)} disabled={busy !== ""}>
                        Collect
                      </button>
                    ) : (
                      "Waits for the fund"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small">
            {offer.kind === "steady"
              ? "Anyone can press Collect. The cash goes to the pool, whoever presses."
              : "Our test fund pays what the seller chose. If they left without choosing, it pays in full after about 15 minutes."}
          </p>
        </section>
      )}
    </div>
  );
}

/** The answer to a lender's first question, with the numbers that speak against it too. */
function Why() {
  const [a, b] = [tested(paysOf(STUCK)), tested(paysOf(LOWER))];
  const loses = sumOf(ALL, { pay: paysOf(LOWER), share: 50 });
  return (
    <div className="why">
      <h2>Why lend?</h2>
      <ul className="risks how">
        <li>
          <b>It earns while it waits</b>
          <span>Your cash is lent out in Blend until somebody sells.</span>
        </li>
        <li>
          <b>You buy for less</b>
          <span>You pay 60 or 70 for shares that the fund says are worth 100, and you are repaid first.</span>
        </li>
        <li>
          <b>
            On {ALL.length} real funds: {a[0]} at 70%, {b[0]} at 60%
          </b>
          <span>
            Before interest, and before the wait. Without one unusual fund: {a[1]} and {b[1]}.
          </span>
        </li>
      </ul>
      <p className="small">
        We worked out 60% after seeing the results, so it is not a test we passed. Even at 60%, lenders lose on {loses.losing} of the {loses.count} funds.{" "}
        <Link href="/ten-funds">See every fund</Link>
      </p>
    </div>
  );
}
