"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { UNIT, money } from "../../lib/demo";
import { GIFT, POOL, POOL_FUND, readBought, readPool, worth, type Bought, type PoolView } from "../../lib/pool";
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
/** Six decimals: a few minutes of interest on ten dollars is a very small number. */
const fine = (n: bigint): string => (Number(n) / Number(UNIT)).toFixed(6);

export function Lend() {
  const steps = useSteps();
  const { plan, run, press, busy } = steps;
  const [pool, setPool] = useState<PoolView | null>(null);
  const [bought, setBought] = useState<Bought[]>([]);
  const [mine, setMine] = useState(0n);
  const [rules, setRules] = useState<Rules | null>(null);
  const [failed, setFailed] = useState(false);
  const now = useClock();

  const refresh = useCallback(async () => {
    try {
      const p = await readPool();
      const [b, m] = await Promise.all([readBought(p.sales, 6), me.myUnits()]);
      setPool(p);
      setBought(b);
      setMine(m);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    me.resume("sale"); // the wallet this visitor used last
    void refresh();
    readRules(POOL_FUND).then(setRules, () => {});
    const t = setInterval(() => void refresh(), 8_000);
    return () => clearInterval(t);
  }, [refresh]);

  const lend = () =>
    press(async () => {
      plan([SAY.shares, STEP.usdc, STEP.lend]);
      await run(SAY.shares, () => me.getReady(false));
      await run(STEP.usdc, me.getUsdc);
      await run(STEP.lend, () => me.lend(GIFT));
      await refresh();
    });
  const leave = () =>
    press(async () => {
      plan([STEP.leave]);
      const [p, units] = await Promise.all([readPool(), me.myUnits()]);
      // The contract's own figure, less Blend's last digits.
      const least = worth(p, units) - 100n;
      await run(STEP.leave, () => me.leave(units, least > 0n ? least : 0n));
      await refresh();
    });
  const collect = (id: number) =>
    press(async () => {
      plan([STEP.collect]);
      if (!me.address()) await me.getReady(false);
      await run(STEP.collect, () => me.collectForPool(id));
      await refresh();
    });

  const can = rules !== null && now > 0 && inTime(rules, now).can;
  const all = pool ? pool.inBlend + pool.cost : 0n;
  /** What joining now costs until the fund has paid for the shares that wait. */
  const start = pool && pool.units > 0n ? GIFT - worth(pool, (GIFT * pool.units) / (pool.inBlend + pool.face)) : 0n;
  const working = steps.now.length > 0 || steps.error !== "";

  return (
    <div data-busy={busy !== ""} data-units={String(mine)}>
      <h1>
        Be the buyer
        <br />
        who is always there.
      </h1>
      <p className="lead">Your cash earns in Blend while it waits, and buys locked shares below what the fund pays.</p>
      {failed && !pool && <p className="lead" role="status">The testnet did not answer. Trying again.</p>}
      <div className="locked">
        <article>
          <h2>The pool</h2>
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
              <dt>What the fund pays for those</dt>
              <dd className="num">{pool ? money(pool.face) : "…"}</dd>
            </div>
            <div>
              <dt>Sales bought</dt>
              <dd className="num">{pool ? pool.sales : "…"}</dd>
            </div>
          </dl>
          <p className="links">
            <a href={`https://stellar.expert/explorer/testnet/contract/${POOL}`} target="_blank" rel="noreferrer">
              The contract
            </a>
            <Link href="/now">Sell to it</Link>
          </p>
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
              ? `Your part starts ${fine(start)} lower: you also pay for the gain on shares that wait. It comes back when the fund pays. `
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
                <th scope="col">Still to come</th>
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
                  <td data-label="Still to come" className="num">
                    {money(b.face)}
                  </td>
                  <td data-label="Came back" className="num">
                    {money(b.back)}
                  </td>
                  <td data-label="Now">
                    {b.face === 0n ? (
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
          <p className="small">Anyone can press Collect. The cash goes to the pool, whoever presses.</p>
        </section>
      )}
    </div>
  );
}
