"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import deployment from "../../deployment.json";
import { readBest, readOwed, readSale } from "../../lib/calls";
import { MY_BID, PAYOUTS, RATE_BPS, SELLER_BPS, SHARES, UNIT, money } from "../../lib/demo";
import { YEAR, quote } from "../../lib/quote";
import { MAKE_WALLET } from "../flow";
import { usePasskey } from "../use-passkey";
import { Progress, Transactions, useSteps, type Plan } from "../steps";
import * as me from "../wallet";

type Phase = "start" | "bought" | "paid";
const step = (key: string, todo: string, doing: string, done: string): Plan => ({ key, todo, doing, done });
const SAY = {
  cash: step("cash", "Get 100 test TUSD", "Getting your test cash", "You have your test cash"),
  offer: step("offer", "Test seller locks 100 shares", "The test seller is locking 100 shares", "The test seller locked 100 shares"),
  bid: (n: bigint) => step("bid", `Bid ${money(n)} TUSD`, `Bidding ${money(n)} TUSD`, `You bid ${money(n)} TUSD`),
  accept: step("accept", "Test seller accepts", "The test seller is accepting", "The test seller accepted your bid"),
  open: (p: number) => step("open", `Test fund pays ${p}%`, `The test fund is opening at ${p}%`, `The test fund opened at ${p}%`),
  settle: step("settle", "Cash out the shares", "Cashing out the shares", "You cashed out the shares"),
  collect: step("collect", "Collect your money", "Collecting your money", "The money reached your wallet"),
};

/** What the buyer gains or loses, signed, to two decimals. */
const gain = (n: bigint): string => (n < 0n ? `−${money(-n)}` : `+${money(n)}`);
const back = (bid: bigint, percent: number, seconds: number): bigint =>
  quote(bid, RATE_BPS, SELLER_BPS, seconds, (SHARES * BigInt(percent)) / 100n).buyer;

export function Buy({ children }: { children: React.ReactNode }) {
  const steps = useSteps();
  const { plan, run, press, busy, setBusy, setError } = steps;
  const [phase, setPhase] = useState<Phase>("start");
  const [bid, setBid] = useState(BigInt(MY_BID.first) * UNIT);
  const [owed, setOwed] = useState<bigint | null>(null);
  const [got, setGot] = useState(0n);
  const [percent, setPercent] = useState(100);
  const [seconds, setSeconds] = useState(0);
  const passkey = usePasskey();
  const id = useRef(0);
  const from = useRef(0);

  // Pick up a purchase that was left half-way, from what the contract says.
  useEffect(() => {
    const old = me.resume("bought_sale");
    if (!old) return;
    setBusy("Finding your purchase");
    Promise.all([readSale(deployment.stub, old), readBest(deployment.stub, old)])
      .then(([s, top]) => {
        const mine = me.address();
        if (!s || !top || s.claim !== mine || s.stage === "open") return me.forgetBought();
        id.current = old;
        setBid(top.cash);
        if (s.stage === "sold") return setPhase("bought");
        setGot(s.paidIn - s.toSeller);
        setPhase("paid");
      })
      .catch(() => setError("Could not read your purchase. Please reload the page."))
      .finally(() => setBusy(""));
  }, [setBusy, setError]);

  // What you are owed, live from the contract, while you wait for the fund.
  const look = useCallback(async () => {
    const o = await readOwed(deployment.stub, id.current).catch(() => null);
    if (o) setOwed(o.total);
  }, []);
  useEffect(() => {
    if (phase !== "bought") return;
    void look();
    const t = setInterval(() => void look(), 6_000);
    return () => clearInterval(t);
  }, [phase, look]);

  const buy = (k?: me.Kind) => {
    if (k) me.use(k);
    return press(async () => {
      from.current ||= performance.now();
      const own = me.kind() === "passkey";
      plan([...(own ? [MAKE_WALLET] : []), SAY.cash, SAY.offer, SAY.bid(bid), SAY.accept]);
      if (own) await run(MAKE_WALLET, me.makePasskey);
      await run(SAY.cash, me.getCash);
      await run(SAY.offer, async () => {
        const r = await me.ask("offer");
        id.current = Number(r.id);
        return r.hash!;
      });
      await run(SAY.bid(bid), () => me.bid(id.current, bid));
      me.saveBought(id.current);
      await run(SAY.accept, async () => (await me.ask("accept", id.current)).hash!);
      setPhase("bought");
    });
  };

  const pay = (p: number) =>
    press(async () => {
      setPercent(p);
      plan([SAY.open(p), SAY.settle, SAY.collect]);
      let s = (await readSale(deployment.stub, id.current))!;
      if (s.stage === "sold") {
        await run(SAY.open(p), async () => (await me.ask("open", id.current, p)).hash!);
        // Refuse anything below what the test fund just said it pays.
        await run(SAY.settle, () => me.cashOutClaim(id.current, s.left, (s.left * BigInt(p)) / 100n));
        s = (await readSale(deployment.stub, id.current))!;
      }
      if ((await me.waiting()) > 0n) await run(SAY.collect, me.withdraw);
      setGot(s.paidIn - s.toSeller);
      if (from.current) setSeconds((performance.now() - from.current) / 1000);
      setPhase("paid");
    });

  function again(): void {
    me.forgetBought();
    id.current = 0;
    from.current = 0;
    setOwed(null);
    setPhase("start");
    steps.clear();
    window.scrollTo({ top: 0 });
  }

  const working = steps.now.length > 0 || steps.error !== "";
  const won = got - bid;
  const [title, lead] =
    phase === "start"
      ? [<>Buy locked shares.<br key="b" />Be paid first.</>, "You pay a seller who cannot wait. When the fund pays, you come before them."]
      : phase === "bought"
        ? ["You paid. Now you wait.", "The shares are locked in the contract until the fund pays."]
        : [won < 0n ? `You lost ${money(-won)} TUSD.` : `You made ${money(won)} TUSD.`, `You paid ${money(bid)} and got back ${money(got)}.`];

  return (
    <div data-phase={phase} data-busy={busy !== ""} data-seconds={seconds} data-sale={id.current}>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      <div className="locked">
        <article>
          <h2>{phase === "start" ? "You pay now" : "You paid"}</h2>
          <p className="figure">
            <span className="num">{money(bid)}</span> TUSD for 100 test shares
          </p>
          {phase === "start" && !working && (
            <div className="set one">
              <label>
                Your bid
                <input
                  type="range"
                  min={MY_BID.from}
                  max={MY_BID.to}
                  step={1}
                  value={Number(bid / UNIT)}
                  onChange={(e) => setBid(BigInt(e.target.value) * UNIT)}
                  aria-valuetext={`${money(bid)} TUSD`}
                />
              </label>
            </div>
          )}
          {phase === "start" &&
            (working ? (
              <Progress steps={steps} />
            ) : (
              <>
                <button className="main" onClick={() => void buy("instant")} disabled={busy !== ""}>
                  {busy || `Bid ${money(bid)} TUSD`}
                </button>
                {passkey && (
                  <button onClick={() => void buy("passkey")} disabled={busy !== ""}>
                    Bid with your fingerprint or face
                  </button>
                )}
              </>
            ))}
          {phase === "start" && (
            <p className="small">The seller and the fund are ours. The seller takes any bid you can choose here.</p>
          )}
          {phase !== "start" && (
            <p className="small links">
              <Link href={`/sale/${id.current}`}>See sale {id.current} as the contract sees it</Link>
            </p>
          )}
        </article>
        <article>
          <h2>{phase === "paid" ? "You got back" : "You are paid first"}</h2>
          <p className="figure">
            <span className="num" data-owed={owed?.toString()}>
              {money(phase === "paid" ? got : phase === "bought" && owed ? owed : bid)}
            </span>
            {phase === "paid"
              ? ` TUSD. The fund paid ${percent}%`
              : phase === "bought"
                ? " TUSD owed to you now, if the fund pays"
                : ` TUSD, plus ${RATE_BPS / 100}% a year, if the fund pays`}
          </p>
          {phase === "start" && <p>Then you get {100 - SELLER_BPS / 100}% of anything left. The rest is the seller&apos;s stub.</p>}
          {phase === "bought" &&
            (working ? (
              <Progress steps={steps} />
            ) : (
              <div>
                <p>Choose what our test fund does. In real life you cannot.</p>
                <div className="choices">
                  {PAYOUTS.map((p) => (
                    <button key={p} onClick={() => void pay(p)} disabled={busy !== ""}>
                      Fund pays {p}%
                    </button>
                  ))}
                </div>
              </div>
            ))}
          {phase === "bought" && !working && <p className="small">If it never pays, this number means nothing.</p>}
          {phase === "paid" && (
            <button className="main" onClick={again}>
              Try another bid
            </button>
          )}
        </article>
      </div>
      <Transactions steps={steps} />
      <Outcomes bid={bid} />
      {phase === "start" && children}
    </div>
  );
}

function Outcomes({ bid }: { bid: bigint }) {
  return (
    <section className="outcomes">
      <div>
        <h2>What you make or lose</h2>
        <p>Paying late helps you only if the fund pays enough.</p>
        <p className="small">TUSD on a bid of {money(bid)}, with the contract&apos;s own formula. Losses are bold.</p>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Fund pays</th>
            <th scope="col">At once</th>
            <th scope="col">After a year</th>
          </tr>
        </thead>
        <tbody>
          {PAYOUTS.map((p) => (
            <tr key={p}>
              <th scope="row" className="num">
                {p}%
              </th>
              {[0, YEAR].map((t) => {
                const n = back(bid, p, t) - bid;
                return (
                  <td key={t} className="num" data-more={n < 0n}>
                    {gain(n)}
                  </td>
                );
              })}
            </tr>
          ))}
          <tr>
            <th scope="row">Never</th>
            <td className="num" data-more="true" colSpan={2}>
              {gain(-bid)}
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
