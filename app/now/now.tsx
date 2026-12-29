"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import deployment from "../../deployment.json";
import { readSale } from "../../lib/calls";
import { UNIT, money } from "../../lib/demo";
import { BLEND_USDC, POOL_FUND, SIZES, offer, readPool } from "../../lib/pool";
import { readRoom, readRules, type Rules } from "../../lib/quarterly";
import { txLink } from "../../lib/stellar";
import { inTime, useClock } from "../clock";
import { MAKE_WALLET, SAY } from "../flow";
import { Progress, Transactions, useSteps, type Plan } from "../steps";
import { Ticket } from "../ticket";
import { usePasskey } from "../use-passkey";
import * as me from "../wallet";

type Phase = "start" | "sold" | "done";
const step = (key: string, todo: string, doing: string, done: string): Plan => ({ key, todo, doing, done });
const n = (shares: bigint): string => String(shares / UNIT);
const STEP = {
  sell: (shares: bigint, cash: bigint) =>
    step("sell", `Sell for ${money(cash)} USDC`, `Selling for ${money(cash)} USDC`, `You sold ${n(shares)} shares for ${money(cash)} USDC`),
  fund: step("fund", "The fund buys the shares back", "The fund is buying the shares back", "The fund paid the pool"),
  stub: step("stub", "Collect your stub", "Collecting your stub", "Your stub reached your wallet"),
};

export function Now({ children }: { children: React.ReactNode }) {
  const steps = useSteps();
  const { plan, run, press, busy, setBusy, setError } = steps;
  const [phase, setPhase] = useState<Phase>("start");
  const [size, setSize] = useState<bigint>(SIZES[1]);
  const [most, setMost] = useState<bigint | null>(null);
  const [rules, setRules] = useState<Rules | null>(null);
  const [stub, setStub] = useState(0n);
  const [sold, setSold] = useState("");
  const [id, setId] = useState(0);
  const passkey = usePasskey();
  const now = useClock();
  const ready = useRef<Promise<string> | null>(null);

  const prepare = useCallback((): Promise<string> => {
    ready.current ??= me.getReady(true).catch((e: unknown) => {
      ready.current = null;
      throw e;
    });
    return ready.current;
  }, []);

  useEffect(() => {
    readPool().then((p) => setMost(p.most), () => {});
    readRules(POOL_FUND).then(setRules, () => {});
    // Pick up a sale whose stub is still to come.
    const old = me.resume("now_sale");
    if (!old) return;
    setBusy("Finding your sale");
    readSale(deployment.stub, old)
      .then((s) => {
        if (!s || s.stub !== me.address() || s.stage === "done") return me.saveNow(0);
        setId(old);
        setSize(s.count);
        setPhase("sold");
      })
      .catch(() => setError("Could not read your sale. Please reload the page."))
      .finally(() => setBusy(""));
  }, [setBusy, setError]);

  // Prepare the test wallet once the visitor starts moving on the page.
  useEffect(() => {
    if (me.nowSale()) return;
    const go = () => void prepare().catch(() => {});
    const events = ["pointermove", "touchstart", "keydown", "scroll"] as const;
    for (const e of events) window.addEventListener(e, go, { once: true, passive: true });
    return () => {
      for (const e of events) window.removeEventListener(e, go);
    };
  }, [prepare]);

  const { now: cash, stub: hoped } = offer(size, rules?.priceBps);
  const tooBig = most !== null && cash > most;

  const sell = () =>
    press(async () => {
      const own = me.kind() === "passkey";
      const last = STEP.sell(size, cash);
      plan([...(own ? [MAKE_WALLET] : []), SAY.shares, SAY.approve, last]);
      if (own) await run(MAKE_WALLET, me.makePasskey);
      await run(SAY.shares, own ? () => me.getReady(true) : prepare);
      await run(SAY.approve, () =>
        me.approved().catch((e: unknown) => {
          ready.current = null; // the wallet may have been used up
          throw e;
        }),
      );
      await run(last, async () => {
        const r = await me.sellNow(size, cash);
        me.saveNow(r.id);
        setId(r.id);
        setSold(r.hash);
        return r.hash;
      });
      setPhase("sold");
    });

  const finish = () =>
    press(async () => {
      plan([STEP.fund, STEP.stub]);
      const s = await readSale(deployment.stub, id);
      if (s?.stage === "sold") {
        await run(STEP.fund, async () => {
          try {
            return await me.collectForPool(id);
          } catch (e) {
            if ((await readRoom(POOL_FUND, s.holder)) > 0n) throw e;
            throw new Error("The fund's window shut before this arrived. Nothing moved. Try again next quarter.");
          }
        });
      } else await run(STEP.fund, () => Promise.resolve(""));
      setStub((await readSale(deployment.stub, id))!.toSeller);
      if ((await me.waiting(BLEND_USDC)) > 0n) await run(STEP.stub, () => me.withdraw(BLEND_USDC));
      me.saveNow(0);
      setPhase("done");
    });

  function again(): void {
    me.saveNow(0);
    ready.current = null;
    steps.clear();
    setSold("");
    setStub(0n);
    setPhase("start");
    window.scrollTo({ top: 0 });
  }

  const working = steps.now.length > 0 || steps.error !== "";
  const main = (text: string, act: () => void, off = false) =>
    working ? (
      <Progress steps={steps} />
    ) : (
      <button className="main" onClick={act} disabled={busy !== "" || off}>
        {busy || text}
      </button>
    );
  const fund = rules && now ? inTime(rules, now) : null;
  const [title, lead] = {
    start: [
      <>
        One press.
        <br />
        Cash in your wallet.
      </>,
      "A pool of lenders buys your locked shares at once. You keep a stub.",
    ],
    sold: [`You have your ${money(cash)} USDC.`, "And a stub, for when the fund pays."],
    done: [`You ended with ${money(cash + stub)} USDC.`, `${money(cash)} at once, then ${money(stub)} from the stub.`],
  }[phase] as [React.ReactNode, string];

  return (
    <div data-phase={phase} data-busy={busy !== ""} data-sale={id}>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      <Ticket
        unit="USDC"
        torn={phase !== "start"}
        cashLabel={phase === "start" ? `Cash now, for ${n(size)} test shares` : "In your wallet"}
        cash={money(cash)}
        cashMore={
          phase === "start" ? (
            <>
              {!working && (
                <fieldset className="ways">
                  <legend>Sell</legend>
                  {SIZES.map((s) => (
                    <label key={String(s)} data-on={size === s}>
                      <input type="radio" name="size" checked={size === s} onChange={() => setSize(s)} disabled={busy !== ""} />
                      <b>{n(s)} shares</b>
                      <span>{money(offer(s, rules?.priceBps).now)} now</span>
                    </label>
                  ))}
                </fieldset>
              )}
              {main(
                `Sell now for ${money(cash)} USDC`,
                () => {
                  me.use("instant");
                  void sell();
                },
                tooBig,
              )}
              {passkey && !working && (
                <button
                  disabled={busy !== "" || tooBig}
                  onClick={() => {
                    me.use("passkey");
                    void sell();
                  }}
                >
                  Sell with your fingerprint or face
                </button>
              )}
              {tooBig ? (
                <p className="small" role="status">
                  Most of the pool waits for the fund right now. It can pay {money(most)} USDC for one sale.
                </p>
              ) : (
                <p className="small">Test money. The fund is ours, the lending market is Blend&apos;s.</p>
              )}
            </>
          ) : (
            <p className="small">Paid by the pool. Yours whatever the fund does.</p>
          )
        }
        stub={phase === "done" ? (stub > 0n ? "paid" : "nothing") : "maybe"}
        stubLabel={phase === "done" ? "Your stub, in your wallet" : "Your stub, when the fund pays"}
        stubValue={money(phase === "done" ? stub : hoped)}
        stubMore={
          <>
            {phase === "start" && <p className="small">Half of what the fund pays above what the pool is owed.</p>}
            {phase === "sold" && (
              <>
                {main(fund?.can ? "The fund is open: collect" : fund ? `The fund opens in ${fund.wait} s` : "Reading the fund's clock", () => void finish(), !fund?.can)}
                <p className="small">It buys shares back once a quarter. Here a quarter is {rules?.every ?? 90} seconds.</p>
              </>
            )}
            {phase === "done" && <p className="small">A little interest went to the pool.</p>}
          </>
        }
      />
      {phase !== "start" && sold && <OneTransaction shares={n(size)} cash={money(cash)} hash={sold} />}
      <Transactions steps={steps} />
      {phase !== "start" && (
        <p className="links more">
          <Link href={`/sale/${id}`}>See sale {id} as the contract sees it</Link>
          <Link href="/lend">See the pool that paid you</Link>
        </p>
      )}
      {phase === "done" && (
        <p className="choices">
          <button onClick={again}>Sell again</button>
        </p>
      )}
      {phase !== "sold" && (
        <section className="other">
          <h2>Want more than {money(cash)}?</h2>
          <p>The pool pays a fixed price. If you can wait an hour or a day, let buyers compete for your shares.</p>
          <p className="links">
            <Link href="/sell">Let two test buyers bid</Link>
            <Link href="/market">Sell to a real person</Link>
          </p>
        </section>
      )}
      {phase === "start" && children}
    </div>
  );
}

/** What that one press did. Each line is a transfer in the same transaction. */
function OneTransaction({ shares, cash, hash }: { shares: string; cash: string; hash: string }) {
  const did = [
    ["Your shares", `${shares} locked in Stub, in a contract of their own`],
    ["Blend", `gave the pool ${cash} USDC of its savings back`],
    ["The pool", `bought your shares for ${cash} USDC`],
    ["You", `got ${cash} USDC, and keep the stub`],
  ];
  return (
    <section className="once">
      <h2>All of that was one transaction</h2>
      <ol>
        {did.map(([who, what]) => (
          <li key={who}>
            <b>{who}</b>
            <span>{what}</span>
          </li>
        ))}
      </ol>
      <p>
        If any part had failed, none of it would have happened.{" "}
        <a href={txLink(hash)} target="_blank" rel="noreferrer">
          See it on Stellar
        </a>
      </p>
    </section>
  );
}
