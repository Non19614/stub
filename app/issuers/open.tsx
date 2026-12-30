"use client";

// An issuer names a fund, chooses what its pool pays, and gets a page to send to holders.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { STUCK_PAYOUTS, money } from "../../lib/demo";
import { NAME, OWN_CHOICES, OWN_FIRST, endingFor, goodName, type Chosen } from "../../lib/own";
import { CAREFUL, made, percent, sumOf } from "../../lib/funds";
import { ONE_PRESS } from "../../lib/pool";
import { making, makeFund, makePool, makeShares, joinStub, type Making } from "../own-wallet";
import { Slider } from "../slider";
import { Progress, Transactions, useSteps, type Plan } from "../steps";
import * as me from "../wallet";

const step = (key: string, todo: string, doing: string, done: string): Plan => ({ key, todo, doing, done });
const STEP = {
  wallet: step("wallet", "Get a test wallet", "Making your test wallet", "Your test wallet is ready"),
  shares: (n: string) => step("shares", `The test issuer creates ${n} shares`, `Creating ${n} shares`, `${n} shares exist on Stellar`),
  fund: (n: string) => step("fund", `You put the ${n} fund on Stellar`, `Putting the ${n} fund on Stellar`, `Your ${n} fund is on Stellar`),
  pool: step("pool", "You open its pool", "Opening its pool", "Your pool is on Stellar"),
  join: step("join", "Stub lists the fund, and our test lender goes first", "Listing the fund and lending the first 40 USDC", "Stub lists your fund, and 40 USDC wait in Blend"),
};

export function Open() {
  const steps = useSteps();
  const { plan, run, press, busy } = steps;
  const router = useRouter();
  const [name, setName] = useState("");
  const [c, setC] = useState<Chosen>(OWN_FIRST);
  const [mine, setMine] = useState<Making | null>(null);
  const set = (more: Partial<Chosen>) => setC((old) => ({ ...old, ...more }));

  useEffect(() => {
    // The passkey wallet signs only the calls it knows, and these are not among them.
    me.useOnly("instant");
    const m = making();
    setMine(m);
    if (m) setName(m.name); // go on where it stopped
    if (m?.chosen) setC(m.chosen);
    return () => me.useOnly(null);
  }, []);

  const good = goodName(name);
  const working = steps.now.length > 0 || steps.error !== "";
  const now = endingFor(ONE_PRESS, c, 100).cash;
  const past = sumOf(CAREFUL, c);

  const open = () =>
    press(async () => {
      plan([STEP.wallet, STEP.shares(name), STEP.fund(name), STEP.pool, STEP.join]);
      await run(STEP.wallet, () => me.getReady(false));
      await run(STEP.shares(name), () => makeShares(name));
      await run(STEP.fund(name), makeFund);
      await run(STEP.pool, () => makePool(c));
      await run(STEP.join, joinStub);
      router.push(`/fund/${making()!.pool}`);
    });

  return (
    <div data-open={busy !== ""}>
      <div className="locked">
        <article>
          <h2>Your fund, and what its pool pays</h2>
          <form
            id="open"
            className="set one"
            onSubmit={(e) => {
              e.preventDefault();
              if (good) void open();
            }}
          >
            <label className="field">
              Name of your test fund
              <input
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, NAME.most))}
                placeholder="LAGOS"
                spellCheck={false}
                autoComplete="off"
                disabled={busy !== "" || mine?.open}
                aria-describedby="name-rule"
              />
              <span id="name-rule" className="small">
                {NAME.least} to {NAME.most} letters
              </span>
            </label>
            <Slider name="Paid at once, of what you say a share is worth" value={c.pay} range={OWN_CHOICES.pay} show={`${c.pay}%`} set={(pay) => set({ pay })} />
            <Slider name="The holder's share of the rest" value={c.share} range={OWN_CHOICES.share} show={`${c.share}%`} set={(share) => set({ share })} />
          </form>
        </article>
        <article className="result">
          <h2>A holder with shares worth 10.00</h2>
          <p className="figure">
            <span className="num">{money(now)}</span> USDC at once
          </p>
          <dl>
            {STUCK_PAYOUTS.map((p) => {
              const e = endingFor(ONE_PRESS, c, p);
              return (
                <div key={p}>
                  <dt>If you pay {p}% in the end</dt>
                  <dd>
                    holder {money(e.cash + e.stub)}, lenders {e.lenders < 0n ? `lose ${money(-e.lenders)}` : `make ${money(e.lenders)}`}
                  </dd>
                </div>
              );
            })}
            <div>
              <dt>
                Lenders on <Link href="/ten-funds">22 real funds</Link>, at these terms
              </dt>
              <dd>
                {percent(made(past))}, losing on {past.losing} of {past.count}
              </dd>
            </div>
          </dl>
          {working ? (
            <Progress steps={steps} />
          ) : mine?.open ? (
            <Link className="go" href={`/fund/${mine.pool}`}>
              Go to {mine.name}
            </Link>
          ) : (
            <button className="main" form="open" disabled={!good || busy !== ""}>
              {busy || (good ? `Open a pool for ${name}` : "Name your fund first")}
            </button>
          )}
          {!working &&
            (mine?.open ? (
              <p className="small">You have opened {mine.name}. One test wallet runs one fund: use a private window to open another.</p>
            ) : (
              <p className="small">About 30 seconds. Test money, before interest. Our server approves your fund by itself, if it runs exactly our two contracts. After that only your wallet runs it.</p>
            ))}
        </article>
      </div>
      <Transactions steps={steps} />
    </div>
  );
}
