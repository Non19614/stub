"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import deployment from "../../deployment.json";
import { readBest, readOwed, readSale } from "../../lib/calls";
import { MY_BID, PAYOUTS, RATE_BPS, SELLER_BPS, UNIT } from "../../lib/demo";
import { ARC_BID, FROM_ARC, HAS_ARC, TUSD, moneyOf, type Money } from "../../lib/money";
import { YEAR, quote } from "../../lib/quote";
import { MAKE_WALLET } from "../flow";
import { usePasskey } from "../use-passkey";
import { Progress, Transactions, useSteps, type Plan } from "../steps";
import * as me from "../wallet";

const amount = (n: bigint, m: Money): string => `${m.show(n)} ${m.code}`;
const count = (m: Money): string => (m.shares < UNIT ? `${Number(m.shares) / Number(UNIT)} of a share` : `${m.shares / UNIT} shares`);
type Phase = "start" | "bought" | "paid";
const step = (key: string, todo: string, doing: string, done: string): Plan => ({ key, todo, doing, done });
const SAY = {
  cash: step("cash", "Get 100 test TUSD", "Getting your test cash", "You have your test cash"),
  offer: (m: Money) => step("offer", `Test seller locks ${count(m)}`, `The test seller is locking ${count(m)}`, `The test seller locked ${count(m)}`),
  burn: step("burn", "USDC leaves Arc", "Our test buyer is sending USDC on Arc", "0.08 USDC left Arc, another chain"),
  connect: step("connect", "Connect your wallet on Arc", "Waiting for your wallet", "Your wallet on Arc is connected"),
  allow: step("allow", "Let the bridge take 0.08 USDC", "Your wallet asks: let the bridge take 0.08 USDC", "You let the bridge take 0.08 USDC"),
  mine: step("mine", "Your USDC leaves Arc", "Your wallet asks: send 0.08 USDC", "Your 0.08 USDC left Arc, another chain"),
  arrive: step("arrive", "Circle's bridge delivers it here", "Circle's bridge is bringing it to Stellar", "It arrived in your wallet on Stellar"),
  bid: (n: bigint, m: Money) => step("bid", `Bid ${amount(n, m)}`, `Bidding ${amount(n, m)}`, `You bid ${amount(n, m)}`),
  accept: step("accept", "Test seller accepts", "The test seller is accepting", "The test seller accepted your bid"),
  open: (p: number) => step("open", `Test fund pays ${p}%`, `The test fund is opening at ${p}%`, `The test fund opened at ${p}%`),
  settle: step("settle", "Cash out the shares", "Cashing out the shares", "You cashed out the shares"),
  collect: step("collect", "Collect your money", "Collecting your money", "The money reached your wallet"),
};

/** What the buyer gains or loses, signed. */
const gain = (n: bigint, m: Money): string => (n < 0n ? `−${m.show(-n)}` : `+${m.show(n)}`);
const back = (bid: bigint, percent: number, seconds: number, m: Money): bigint =>
  quote(bid, RATE_BPS, SELLER_BPS, seconds, (m.shares * BigInt(percent)) / 100n).buyer;

/** The ways to pay, all in view at once. */
type Way = "cash" | "arc" | "mine";
const WAYS: { way: Way; name: string; note: string }[] = [
  { way: "cash", name: "Test cash", note: "Quickest" },
  { way: "arc", name: "USDC", note: "From Arc" },
  { way: "mine", name: "MetaMask", note: "Your USDC" },
];

export function Buy({ children }: { children: React.ReactNode }) {
  const steps = useSteps();
  const { plan, run, press, busy, setBusy, setError } = steps;
  const [phase, setPhase] = useState<Phase>("start");
  const [bid, setBid] = useState(BigInt(MY_BID.first) * UNIT);
  const [cur, setCur] = useState<Money>(TUSD);
  const [way, setWay] = useState<Way>("cash");
  const [owed, setOwed] = useState<bigint | null>(null);
  const [got, setGot] = useState(0n);
  const [percent, setPercent] = useState(100);
  const [seconds, setSeconds] = useState(0);
  const passkey = usePasskey();
  /** The visitor's own USDC left Arc in an earlier visit and still waits to be used. */
  const [sent, setSent] = useState(false);
  const id = useRef(0);
  const from = useRef(0);
  /** The transaction on Arc, so that a second try never sends twice. */
  const onArc = useRef("");

  function choose(w: Way): void {
    setWay(w);
    setCur(w === "cash" ? TUSD : FROM_ARC);
    setBid(w === "cash" ? BigInt(MY_BID.first) * UNIT : ARC_BID);
  }

  // Pick up a purchase that was left half-way, from what the contract says.
  useEffect(() => {
    const old = me.resume("bought_sale");
    if (me.onItsWay()) {
      setSent(true);
      choose("mine");
    }
    if (!old) return;
    setBusy("Finding your purchase");
    Promise.all([readSale(deployment.stub, old), readBest(deployment.stub, old)])
      .then(([s, top]) => {
        const mine = me.address();
        // Closed before the seller accepted: the next press picks that sale up again.
        if (s?.stage === "open" && top?.buyer === mine) return void (id.current = old);
        if (!s || !top || s.claim !== mine || s.stage === "open") return me.forgetBought();
        id.current = old;
        setBid(top.cash);
        setCur(moneyOf(s.cash));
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
      plan([...(own ? [MAKE_WALLET] : []), SAY.cash, SAY.offer(TUSD), SAY.bid(bid, TUSD), SAY.accept]);
      if (own) await run(MAKE_WALLET, me.makePasskey);
      await run(SAY.cash, me.getCash);
      await run(SAY.offer(TUSD), async () => {
        const r = await me.ask("offer");
        id.current = Number(r.id);
        return r.hash!;
      });
      await run(SAY.bid(bid, TUSD), () => me.bid(id.current, bid));
      me.saveBought(id.current);
      await run(SAY.accept, async () => (await me.ask("accept", id.current)).hash!);
      setPhase("bought");
    });
  };

  /** The same purchase, paid with USDC that comes from another chain. */
  const buyFromArc = () => {
    me.use(me.address() ? me.kind() : "instant");
    return press(async () => {
      from.current ||= performance.now();
      const all = [SAY.cash, SAY.offer(FROM_ARC), SAY.burn, SAY.arrive, SAY.bid(ARC_BID, FROM_ARC), SAY.accept];
      plan(all);
      await run(SAY.cash, me.getCash);
      await run(SAY.offer(FROM_ARC), async () => {
        const r = await me.offerUsdc();
        if (r.id !== id.current) onArc.current = "";
        id.current = r.id;
        return r.hash;
      });
      await run(SAY.burn, async () => (onArc.current ||= await me.fromArc(id.current)));
      await run(SAY.arrive, () => me.arrive(onArc.current));
      await run(SAY.bid(ARC_BID, FROM_ARC), () => me.bid(id.current, ARC_BID));
      me.saveBought(id.current);
      await run(SAY.accept, async () => (await me.ask("accept", id.current)).hash!);
      onArc.current = "";
      setPhase("bought");
    });
  };

  /** The same again, with USDC from the visitor's own wallet on Arc. */
  const buyWithMine = () => {
    me.use("instant");
    return press(async () => {
      from.current ||= performance.now();
      const arc = await import("../arc-wallet");
      // A bid that was made already holds the money, so never ask for it again.
      const made = id.current > 0 && (await me.waitsForSeller(id.current, FROM_ARC.token));
      // Money that left Arc before, perhaps in an earlier visit, is used first.
      const before = me.onItsWay();
      const ask = !made && !before;
      plan([
        ...(ask ? [SAY.connect] : []),
        ...(made ? [] : [SAY.cash, SAY.offer(FROM_ARC)]),
        ...(ask ? [SAY.allow, SAY.mine] : []),
        ...(made ? [] : [SAY.arrive, SAY.bid(ARC_BID, FROM_ARC)]),
        SAY.accept,
      ]);
      if (!made) {
        let who: `0x${string}` | null = null;
        if (ask) {
          await run(SAY.connect, async () => {
            who = await arc.connect();
            return "";
          });
        }
        try {
          await run(SAY.cash, me.getCash);
          await run(SAY.offer(FROM_ARC), async () => {
            const r = await me.offerUsdc(true);
            id.current = r.id;
            return r.hash;
          });
        } catch (e) {
          if (!(e instanceof me.StillComing)) throw e;
          me.forgetOnArc();
          setSent(false);
          throw new Error("This test wallet has used its runs, so your test USDC stays in it. Try again to start with a new one.");
        }
        if (who) {
          const mine: `0x${string}` = who;
          await run(SAY.allow, () => arc.allow(mine));
          await run(SAY.mine, () => arc.send(mine, me.address(), me.rememberOnArc));
        } else {
          await arc.wait(before).catch((e: unknown) => {
            if (e instanceof arc.Refused) me.forgetOnArc();
            throw e;
          });
        }
        await run(SAY.arrive, () => me.arrive(me.onItsWay()));
        await run(SAY.bid(ARC_BID, FROM_ARC), () => me.bid(id.current, ARC_BID));
      }
      me.saveBought(id.current);
      me.forgetOnArc();
      setSent(false);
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
      if ((await me.waiting(cur.token)) > 0n) await run(SAY.collect, () => me.withdraw(cur.token));
      setGot(s.paidIn - s.toSeller);
      if (from.current) setSeconds((performance.now() - from.current) / 1000);
      setPhase("paid");
    });

  function again(): void {
    me.forgetBought();
    id.current = 0;
    from.current = 0;
    onArc.current = "";
    setOwed(null);
    choose(me.onItsWay() ? "mine" : "cash");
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
        : [won < 0n ? `You lost ${amount(-won, cur)}.` : `You made ${amount(won, cur)}.`, `You paid ${cur.show(bid)} and got back ${cur.show(got)}.`];

  return (
    <div data-phase={phase} data-busy={busy !== ""} data-seconds={seconds} data-sale={id.current}>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      <div className="locked">
        <article>
          <h2>{phase === "start" ? "You pay now" : "You paid"}</h2>
          {phase === "start" && !working && HAS_ARC && (
            <fieldset className="ways">
              <legend>Pay with</legend>
              {WAYS.map((w) => (
                <label key={w.way} data-on={way === w.way}>
                  <input type="radio" name="way" checked={way === w.way} onChange={() => choose(w.way)} disabled={busy !== ""} />
                  <b>{w.name}</b>
                  <span>{w.note}</span>
                </label>
              ))}
            </fieldset>
          )}
          <p className="figure">
            <span className="num">{cur.show(bid)}</span> {cur.code} for {count(cur).replace(" share", " test share")}
          </p>
          {phase === "start" && !working && way === "cash" && (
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
                  aria-valuetext={`${amount(bid, cur)}`}
                />
              </label>
            </div>
          )}
          {phase === "start" &&
            (working ? (
              <Progress steps={steps} />
            ) : (
              <>
                {way === "mine" && (
                  <p>
                    {sent ? (
                      <>
                        <b>Your USDC left Arc in an earlier visit.</b> It is still yours. Finish the bid with it.
                      </>
                    ) : (
                      <>
                        You need MetaMask, or another wallet in this browser, with{" "}
                        <a href="https://faucet.circle.com" target="_blank" rel="noreferrer">
                          free test USDC on Arc
                        </a>
                        . Use an account with no real money in it.
                      </>
                    )}
                  </p>
                )}
                {way === "arc" && <p>Our test buyer on Arc sends it to you over Circle&apos;s bridge. You need no wallet.</p>}
                <button
                  className="main"
                  onClick={() => void (way === "cash" ? buy("instant") : way === "arc" ? buyFromArc() : buyWithMine())}
                  disabled={busy !== ""}
                >
                  {busy ||
                    (way === "mine"
                      ? sent
                        ? "Finish my bid"
                        : `Connect wallet and bid ${amount(bid, cur)}`
                      : `Bid ${amount(bid, cur)}${way === "arc" ? " from Arc" : ""}`)}
                </button>
                {passkey && way === "cash" && (
                  <button onClick={() => void buy("passkey")} disabled={busy !== ""}>
                    Bid with your fingerprint or face
                  </button>
                )}
              </>
            ))}
          {phase === "start" && steps.error !== "" && (
            <button onClick={steps.clear}>Choose another way to pay</button>
          )}
          {phase === "start" && !working && (
            <p className="small">
              {way === "mine"
                ? "Your wallet asks before anything is sent. The seller and the fund are ours."
                : way === "arc"
                  ? "It is test USDC. The buyer on Arc, the seller and the fund are ours."
                  : "The seller and the fund are ours. The seller takes any bid you can choose here."}
            </p>
          )}
          {phase !== "start" && (
            <p className="small links">
              <Link href={`/sale/${id.current}`}>See sale {id.current} as the contract sees it</Link>
            </p>
          )}
          {phase === "bought" && !working && (
            <button onClick={again} disabled={busy !== ""}>
              Make another bid
            </button>
          )}
        </article>
        <article className="result">
          <h2>{phase === "paid" ? "You got back" : "You are paid first"}</h2>
          <p className="figure">
            <span className="num" data-owed={owed?.toString()}>
              {cur.show(phase === "paid" ? got : phase === "bought" && owed ? owed : bid)}
            </span>
            {phase === "paid"
              ? ` ${cur.code}. The fund paid ${percent}%`
              : phase === "bought"
                ? ` ${cur.code} owed to you now, if the fund pays`
                : ` ${cur.code}, plus ${RATE_BPS / 100}% a year, if the fund pays`}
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
      <Outcomes bid={bid} cur={cur} />
      {phase === "start" && children}
    </div>
  );
}

function Outcomes({ bid, cur }: { bid: bigint; cur: Money }) {
  return (
    <section className="outcomes">
      <div>
        <h2>What you make or lose</h2>
        <p>Paying late helps you only if the fund pays enough.</p>
        <p className="small">{cur.code} on a bid of {cur.show(bid)}, with the contract&apos;s own formula. Losses are bold.</p>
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
                const n = back(bid, p, t, cur) - bid;
                return (
                  <td key={t} className="num" data-more={n < 0n}>
                    {gain(n, cur)}
                  </td>
                );
              })}
            </tr>
          ))}
          <tr>
            <th scope="row">Never</th>
            <td className="num" data-more="true" colSpan={2}>
              {gain(-bid, cur)}
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
