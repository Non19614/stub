"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import deployment from "../../deployment.json";
import { readSale } from "../../lib/calls";
import { STUCK_PAYOUTS, money } from "../../lib/demo";
import { BLEND_USDC, LOWER, OFFERS, askedFor, cashNow, ending, offerOf, paysOf, readPool, type Offer } from "../../lib/pool";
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
const STEP = {
  sell: (cash: string) => step("sell", `Sell for ${cash} USDC`, `Selling for ${cash} USDC`, `You sold 10 shares for ${cash} USDC`),
  pays: (p: number) => step("open", `The fund pays ${p}%`, `The fund is paying ${p}%`, `The fund paid ${p}% of what it said`),
  fund: step("fund", "The pool collects from the fund", "The pool is collecting from the fund", "The fund paid the pool"),
  stub: step("stub", "Collect your stub", "Collecting your stub", "Your stub reached your wallet"),
};
const NAME = {
  stuck: { title: "I am stuck in it", more: "It may pay less than it says" },
  steady: { title: "It pays on time", more: "Its price is fixed" },
} as const;

/** The main button pays 70%. The 60% pool is here only for somebody who comes for it. */
const USUAL = OFFERS.filter((o) => o !== LOWER);

/** What really happened, read from the contract once the fund has paid. */
interface End {
  stub: bigint;
  /** What the lenders made, or lost. */
  lenders: bigint;
  percent: number;
}

export function Now({ children }: { children: React.ReactNode }) {
  const steps = useSteps();
  const { plan, run, press, busy, setBusy, setError } = steps;
  const [phase, setPhase] = useState<Phase>("start");
  const [offer, setOffer] = useState<Offer>(OFFERS[0]!);
  const [most, setMost] = useState<Record<string, bigint>>({});
  const [choice, setChoice] = useState(USUAL);
  const [rules, setRules] = useState<Rules | null>(null);
  const [end, setEnd] = useState<End | null>(null);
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
    for (const o of OFFERS) {
      readPool(o).then((p) => setMost((was) => ({ ...was, [o.pool]: p.most })), () => {});
      if (o.kind === "steady") readRules(o.fund).then(setRules, () => {});
    }
    const asked = askedFor(window.location.search);
    if (asked) {
      setOffer(asked);
      if (asked === LOWER) setChoice([LOWER, ...USUAL.filter((o) => o.kind !== "stuck")]);
    }
    // Pick up a sale whose stub is still to come.
    const old = me.resume("now_sale");
    if (!old) return;
    setBusy("Finding your sale");
    readSale(deployment.stub, old)
      .then((s) => {
        const by = s && offerOf(s.claim);
        if (!s || !by || s.stub !== me.address() || s.stage === "done") return me.saveNow(0);
        setId(old);
        setOffer(by);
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

  const stuck = offer.kind === "stuck";
  const cash = cashNow(offer);
  const full = ending(offer, 100);
  const can = most[offer.pool];
  const tooBig = can !== undefined && cash > can;

  const sell = () =>
    press(async () => {
      const own = me.kind() === "passkey";
      const last = STEP.sell(money(cash));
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
        const r = await me.sellNow(offer);
        me.saveNow(r.id);
        setId(r.id);
        setSold(r.hash);
        return r.hash;
      });
      setPhase("sold");
    });

  /** The fund pays: `percent` of what it said, because the visitor chose that, or all of it by its clock. */
  const finish = (percent: number) =>
    press(async () => {
      const pays = STEP.pays(percent);
      const hasStub = ending(offer, percent).stub > 0n;
      plan([...(stuck ? [pays] : []), STEP.fund, ...(hasStub ? [STEP.stub] : [])]);
      const s = await readSale(deployment.stub, id);
      const waits = s?.stage === "sold";
      if (stuck) await run(pays, async () => (waits ? (await me.ask("open", id, percent)).hash! : ""));
      await run(STEP.fund, async () => {
        if (!waits) return "";
        try {
          return await me.collectForPool(offer.pool, id);
        } catch (e) {
          if (stuck || (await readRoom(offer.fund, s.holder)) > 0n) throw e;
          throw new Error("The fund's window shut before this arrived. Nothing moved. Try again next quarter.");
        }
      });
      const after = (await readSale(deployment.stub, id))!;
      // What the fund really paid: this may be a second try, or our server may have been first.
      setEnd({
        stub: after.toSeller,
        lenders: after.paidIn - after.toSeller - cash,
        percent: Number((after.paidIn * 100n) / after.count),
      });
      if ((await me.waiting(BLEND_USDC)) > 0n) await run(STEP.stub, () => me.withdraw(BLEND_USDC));
      me.saveNow(0);
      setPhase("done");
    });

  function again(): void {
    me.saveNow(0);
    ready.current = null;
    steps.clear();
    setSold("");
    setEnd(null);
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
  const clock = rules && now ? inTime(rules, now) : null;
  const stub = end?.stub ?? 0n;
  const [title, lead] = {
    start: [
      <>
        One press.
        <br />
        Cash in your wallet.
      </>,
      stuck
        ? `You are stuck in a fund. A pool of lenders pays ${paysOf(offer)}% of what it says your shares are worth, and you keep a stub.`
        : "Your fund pays on time, but not today. A pool of lenders pays 96% at once, and you keep a stub.",
    ],
    sold: [`You have your ${money(cash)} USDC.`, stuck ? "Now choose what the fund pays in the end." : "And a stub, for when the fund pays."],
    done: [
      stub > 0n ? `You ended with ${money(cash + stub)} USDC.` : `You keep your ${money(cash)} USDC.`,
      stub > 0n
        ? `${money(cash)} at once, then ${money(stub)} from the stub.`
        : `The fund paid only ${end?.percent ?? 0}%, so the stub pays nothing. The lenders take the loss, not you.`,
    ],
  }[phase] as [React.ReactNode, string];

  return (
    <div data-phase={phase} data-busy={busy !== ""} data-sale={id} data-offer={offer.kind}>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      <Ticket
        unit="USDC"
        torn={phase !== "start"}
        cashLabel={phase === "start" ? "Cash now, for 10 test shares" : "In your wallet"}
        cash={money(cash)}
        cashMore={
          phase === "start" ? (
            <>
              {!working && choice.length > 1 && (
                <fieldset className="ways">
                  <legend>Which fund are you in?</legend>
                  {choice.map((o) => (
                    <label key={o.pool} data-on={offer === o}>
                      <input type="radio" name="offer" checked={offer === o} onChange={() => setOffer(o)} disabled={busy !== ""} />
                      <b>{NAME[o.kind].title}</b>
                      <span>{NAME[o.kind].more}</span>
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
                  Most of this pool waits for the fund right now. It can pay {money(can)} USDC for one sale.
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
        stubLabel={phase === "done" ? (stub > 0n ? "Your stub, in your wallet" : "Your stub pays nothing this time") : "Your stub, if the fund pays in full"}
        stubValue={money(phase === "done" ? stub : full.stub)}
        stubMore={
          <>
            {phase === "start" && <p className="small">Half of what the fund pays above what the pool is owed.</p>}
            {phase === "sold" &&
              (stuck ? (
                <>
                  {working ? (
                    <Progress steps={steps} />
                  ) : (
                    <div className="pays">
                      {STUCK_PAYOUTS.map((p) => (
                        <button key={p} className={p === 100 ? "main" : ""} onClick={() => void finish(p)} disabled={busy !== ""}>
                          The fund pays {p}%
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="small">Our test fund. Your choice makes it pay.</p>
                </>
              ) : (
                <>
                  {main(
                    clock?.can ? "The fund is open: collect" : clock ? `The fund opens in ${clock.wait} s` : "Reading the fund's clock",
                    () => void finish(100),
                    !clock?.can,
                  )}
                  <p className="small">It buys shares back once a quarter. Here a quarter is {rules?.every ?? 90} seconds.</p>
                </>
              ))}
            {phase === "done" && stub > 0n && <p className="small">A little interest went to the pool.</p>}
          </>
        }
      />
      {phase === "done" && end && (
        <p className="who">
          The lenders paid {money(cash)} and got back {money(cash + end.lenders)}.{" "}
          <b>{end.lenders < 0n ? `They lost ${money(-end.lenders)}.` : `They made ${money(end.lenders)}.`}</b>
        </p>
      )}
      {phase !== "start" && sold && <OneTransaction cash={money(cash)} hash={sold} />}
      <Transactions steps={steps} />
      {phase !== "start" && (
        <p className="links more">
          <Link href={`/sale/${id}`}>See sale {id} as the contract sees it</Link>
          <Link href={`/lend?pays=${paysOf(offer)}`}>See the pool that paid you</Link>
        </p>
      )}
      {phase === "done" && (
        <p className="choices">
          <button onClick={again}>{stuck ? "Sell again, and let the fund pay something else" : "Sell again"}</button>
        </p>
      )}
      {stuck && phase !== "sold" && <Endings offer={offer} />}
      {phase !== "sold" && (
        <section className="other">
          <h2>Want more than {money(cash)}?</h2>
          <p>The pool pays at once, and that costs you something. If you can wait an hour or a day, let buyers compete for your shares.</p>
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

/** Who gains and who loses, for each thing the fund may do. */
function Endings({ offer }: { offer: Offer }) {
  return (
    <section>
      <h2>What if the fund pays less than it said?</h2>
      <p>Your cash is safe either way. When the fund pays less, your stub shrinks first. After that, the lenders lose.</p>
      <table className="count">
        <thead>
          <tr>
            <th scope="col">Fund pays</th>
            <th scope="col">You, if you waited</th>
            <th scope="col">You, with Stub</th>
            <th scope="col">The lenders</th>
          </tr>
        </thead>
        <tbody>
          {STUCK_PAYOUTS.map((p) => {
            const e = ending(offer, p);
            return (
              <tr key={p}>
                <th scope="row" className="num">
                  {p}%
                </th>
                <td data-label="You, if you waited" className="num">
                  {money(e.waited)}
                </td>
                <td data-label="You, with Stub" className="num">
                  {money(e.seller)}
                </td>
                <td data-label="The lenders" className="num">
                  {e.lenders === 0n ? "break even" : e.lenders < 0n ? `lose ${money(-e.lenders)}` : `make ${money(e.lenders)}`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="small">USDC for 10 test shares that the fund says are worth 10.00, before interest.</p>
    </section>
  );
}

/** What that one press did. Each line is a transfer in the same transaction. */
function OneTransaction({ cash, hash }: { cash: string; hash: string }) {
  const did = [
    ["Your shares", "10 locked in Stub, in a contract of their own"],
    ["Blend", `gave the pool ${cash} USDC of its savings back`],
    ["The pool", `bought your shares for ${cash} USDC`],
    ["You", `got ${cash} USDC, and keep the stub`],
  ];
  return (
    <section className="once">
      <h2>Your sale was one transaction</h2>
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
