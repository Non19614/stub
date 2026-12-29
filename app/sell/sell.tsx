"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePasskey } from "../use-passkey";
import deployment from "../../deployment.json";
import { readBest, readSale } from "../../lib/calls";
import { BIDS, PAYOUTS, SELLER_BPS, SHARES, money } from "../../lib/demo";
import { M2 } from "../../lib/m2";
import { splitOver } from "../../lib/quote";
import { MAKE_WALLET, SAY } from "../flow";
import { Progress, Transactions, useSteps } from "../steps";
import { Ticket } from "../ticket";
import * as me from "../wallet";

type Phase = "start" | "offers" | "stub" | "paid" | "done";

const best = BIDS[1];
/** What the stub pays if the fund pays `percent`, before any interest. */
const stubAt = (percent: number): bigint =>
  splitOver((SHARES * BigInt(percent)) / 100n, best, SELLER_BPS).seller;

export function Sell({ children }: { children: React.ReactNode }) {
  const steps = useSteps();
  const { plan, run, press, busy, setBusy, setError } = steps;
  const [phase, setPhase] = useState<Phase>("start");
  const [bids, setBids] = useState(0);
  const [percent, setPercent] = useState(100);
  const [stub, setStub] = useState(0n);
  const [seconds, setSeconds] = useState(0);
  const passkey = usePasskey();
  const id = useRef(0);
  const shares = useRef<Promise<string> | null>(null);
  const firstPress = useRef(0);

  const prepare = useCallback((): Promise<string> => {
    shares.current ??= me.getShares(true).catch((e: unknown) => {
      shares.current = null;
      throw e;
    });
    return shares.current;
  }, []);

  // Pick up a sale that was left half-way, from what the contract says.
  useEffect(() => {
    const old = me.resume("sale");
    if (!old) return;
    setBusy("Finding your sale");
    Promise.all([readSale(deployment.stub, old), me.waiting(), readBest(deployment.stub, old)])
      .then(([s, due, top]) => {
        const passed = s && s.stub !== me.address();
        const over = !s || passed || (s.stage === "done" && (due === 0n || s.toSeller === 0n));
        if (over) return me.forgetSale();
        id.current = old;
        setPercent(me.savedPercent());
        setBids(top && top.cash >= best ? 2 : top ? 1 : 0);
        setStub(s.toSeller);
        if (s.stage === "open") setPhase("offers");
        else if (s.stage === "sold") setPhase(due > 0n ? "offers" : "stub");
        else setPhase("paid");
      })
      .catch(() => setError("Could not read your sale. Please reload the page."))
      .finally(() => setBusy(""));
  }, [setBusy, setError]);

  // Prepare the test wallet once the visitor starts moving on the page.
  useEffect(() => {
    if (me.savedSale()) return;
    const go = () => void prepare().catch(() => {});
    const events = ["pointermove", "touchstart", "keydown", "scroll"] as const;
    for (const e of events) window.addEventListener(e, go, { once: true, passive: true });
    return () => {
      for (const e of events) window.removeEventListener(e, go);
    };
  }, [prepare]);

  async function getBids(): Promise<void> {
    for (const n of [1, 2] as const) {
      await run(SAY.bid(n), async () => (await me.ask(`bid${n}`, id.current)).hash!);
      setBids(n);
    }
  }

  const sell = (p: number) =>
    press(async () => {
      firstPress.current ||= performance.now();
      setPhase("offers");
      const wait = M2 && !id.current ? [SAY.approve] : [];
      const own = me.kind() === "passkey";
      plan([...(own ? [MAKE_WALLET] : []), SAY.shares, ...wait, SAY.list, SAY.bid(1), SAY.bid(2)]);
      if (own) await run(MAKE_WALLET, me.makePasskey);
      await run(SAY.shares, own ? () => me.getShares(true) : prepare);
      if (!id.current) {
        if (M2) {
          await run(SAY.approve, () =>
            me.approved().catch((e: unknown) => {
              shares.current = null; // the wallet may have been used up
              throw e;
            }),
          );
        }
        await run(SAY.list, async () => {
          const r = await me.list();
          id.current = r.id;
          me.saveSale(r.id, p);
          return r.hash;
        });
      }
      await getBids();
    });

  const accept = () =>
    press(async () => {
      if (!id.current) return void (await sell(percent));
      if (bids < 2) {
        plan([SAY.bid(1), SAY.bid(2)]);
        return getBids();
      }
      // The second contract pays the seller in the same transaction.
      plan(M2 ? [SAY.accept] : [SAY.accept, SAY.cash]);
      const s = await readSale(deployment.stub, id.current);
      if (s?.stage === "open") await run(SAY.accept, () => me.signSale("accept", id.current));
      if ((await me.waiting()) > 0n) await run(SAY.cash, me.withdraw);
      setPhase("stub");
    });

  const pay = () =>
    press(async () => {
      plan([SAY.open(percent), SAY.cashout]);
      const s = await readSale(deployment.stub, id.current);
      if (s?.stage === "sold") {
        await run(SAY.open(percent), async () => (await me.ask("open", id.current, percent)).hash!);
        await run(SAY.cashout, async () => (await me.ask("cashout", id.current, percent)).hash!);
      }
      setStub((await readSale(deployment.stub, id.current))!.toSeller);
      setPhase("paid");
    });

  const collect = () =>
    press(async () => {
      plan([SAY.collect(money(stub))]);
      if ((await me.waiting()) > 0n) await run(SAY.collect(money(stub)), me.withdraw);
      if (firstPress.current) setSeconds((performance.now() - firstPress.current) / 1000);
      setPhase("done");
    });

  function tryLess(p: number): void {
    me.forgetSale();
    id.current = 0;
    shares.current = null;
    firstPress.current = 0;
    setPercent(p);
    setBids(0);
    setStub(0n);
    setSeconds(0);
    steps.clear();
    window.scrollTo({ top: 0 });
    void sell(p);
  }

  const working = steps.now.length > 0 || steps.error !== "";
  /** The one button of this screen. While it works, its steps take its place. */
  const main = (text: string, act: () => void) =>
    working ? (
      <Progress steps={steps} />
    ) : (
      <button className="main" onClick={act} disabled={busy !== ""}>
        {busy || text}
      </button>
    );
  const paid = phase === "paid" || phase === "done";
  const nothing = paid && stub === 0n;
  const over = phase === "done" || nothing;
  const [title, lead] = headline();

  function headline(): [React.ReactNode, string] {
    if (phase === "start") {
      const lines = (
        <>
          Sell your shares.
          <br />
          Keep the stub.
        </>
      );
      return [lines, "Cash today, and a share of what the fund pays later."];
    }
    if (phase === "offers") {
      const lead = "Your shares stay locked until the fund pays.";
      return [bids === 2 ? "Both test buyers have bid." : "Selling your 100 test shares.", lead];
    }
    if (phase === "stub") return ["The cash is yours. So is the stub.", "The fund has not paid yet."];
    if (nothing) return [`The fund paid only ${percent}%.`, "You keep the 80.00 TUSD you already have."];
    if (phase === "paid") return ["The fund paid. So did your stub.", "The money is waiting for you."];
    return [`You ended with ${money(best + stub)} TUSD.`, `80.00 first, then ${money(stub)} from the stub.`];
  }

  return (
    <div data-phase={phase} data-busy={busy !== ""} data-seconds={seconds}>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      <Ticket
        torn={phase === "stub" || paid}
        cashLabel={
          phase === "start"
            ? "Cash now, from our test buyer"
            : phase === "offers"
              ? bids === 2
                ? "Best offer"
                : "Best offer so far"
              : "In your wallet"
        }
        cash={phase === "offers" ? money(bids ? BIDS[bids - 1]! : 0n) : money(best)}
        cashMore={
          <>
            {phase === "start" && (
              <>
                {main("Sell 100 test shares", () => {
                  me.use("instant");
                  void sell(percent);
                })}
                {passkey && !working && (
                  <button
                    disabled={busy !== ""}
                    onClick={() => {
                      me.use("passkey");
                      void sell(percent);
                    }}
                  >
                    Sell with your fingerprint or face
                  </button>
                )}
                <p className="small">
                  Two test buyers will bid. Both are ours, and so is the test fund.
                </p>
              </>
            )}
            {phase === "offers" && (
              <>
                {!working && (
                  <ul className="rows">
                    {BIDS.map((b, i) => (
                      <li key={i}>
                        <span>Test buyer {i + 1}</span>
                        {bids > i ? (
                          <span className="num">{money(b)} TUSD</span>
                        ) : (
                          <span>No bid yet</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {main(bids === 2 ? "Accept 80.00 TUSD" : "Continue", () => void accept())}
              </>
            )}
            {phase !== "start" && phase !== "offers" && (
              <p className="small">Paid by test buyer 2. Yours whatever the fund does.</p>
            )}
          </>
        }
        stub={nothing ? "nothing" : paid ? "paid" : "maybe"}
        stubLabel={
          paid
            ? nothing
              ? "Your stub pays nothing this time"
              : phase === "done"
                ? "Your stub, in your wallet"
                : `Your stub. The fund paid ${percent}%`
            : `Your stub, only if the fund pays ${percent}%`
        }
        stubValue={money(paid ? stub : stubAt(percent))}
        stubMore={
          <>
            {(phase === "start" || phase === "offers") && (
              <p className="small">If the fund pays 80% or less, the stub pays nothing.</p>
            )}
            {phase === "stub" && (
              <>
                {main(`Fund pays ${percent}%`, () => void pay())}
                <p className="small">Our test fund. Pressing this makes it pay.</p>
              </>
            )}
            {phase === "paid" && !nothing && main(`Collect ${money(stub)} TUSD`, () => void collect())}
            {paid && !nothing && (
              <p className="small">A few seconds of interest went to the buyer.</p>
            )}
            {nothing && (
              <p className="small">The buyer is repaid first, and {percent}% did not cover it.</p>
            )}
          </>
        }
      />
      {over && (
        <section className="less">
          <h2>What if it pays less?</h2>
          <div className="choices">
            {PAYOUTS.filter((p) => p < 100).map((p) => (
              <button key={p} onClick={() => tryLess(p)} disabled={busy !== ""}>
                Fund pays {p}%
              </button>
            ))}
          </div>
        </section>
      )}
      <Transactions steps={steps} />
      {phase !== "start" && phase !== "offers" && (
        <p className="after">
          <Link href={`/sale/${id.current}`}>See sale {id.current} as the contract sees it</Link>
        </p>
      )}
      {over && (
        <p className="links more">
          <Link href="/market">Sell to a real person</Link>
          <Link href="/buy">Now try the buyer&apos;s side</Link>
          <Link href="/real-case">See it on a real fund</Link>
        </p>
      )}
      {(phase === "start" || over) && <Outcomes />}
      {phase === "start" && children}
    </div>
  );
}

function Outcomes() {
  return (
    <section className="outcomes">
      <div>
        <h2>Wait, or sell with Stub?</h2>
        <p>If the fund pays more than 80%, waiting gets you more. Below that, Stub does.</p>
        <p className="small">
          TUSD for 100 test shares, before interest. The larger amount is bold.
        </p>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Fund pays</th>
            <th scope="col">Waited</th>
            <th scope="col">Sold with Stub</th>
          </tr>
        </thead>
        <tbody>
          {PAYOUTS.map((p) => {
            const [wait, sold] = [(SHARES * BigInt(p)) / 100n, best + stubAt(p)];
            return (
              <tr key={p}>
                <th scope="row" className="num">
                  {p}%
                </th>
                <td className="num" data-more={wait > sold}>
                  {money(wait)}
                </td>
                <td className="num" data-more={sold > wait}>
                  {money(sold)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
