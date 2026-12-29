"use client";

// A seller chooses their own terms, and gets a page of their own to send to buyers.

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SHARES, UNIT, money } from "../../lib/demo";
import { CHOICES, FIRST, left, type Chosen } from "../../lib/market";
import { QUARTERLY } from "../../lib/quarterly";
import { splitOver } from "../../lib/quote";
import { MAKE_WALLET, SAY } from "../flow";
import { Progress, useSteps } from "../steps";
import { usePasskey } from "../use-passkey";
import * as me from "../wallet";

export function Offer() {
  const steps = useSteps();
  const { plan, run, press, busy } = steps;
  const router = useRouter();
  const passkey = usePasskey();
  const [c, setC] = useState<Chosen>(FIRST);
  const set = (more: Partial<Chosen>) => setC((old) => ({ ...old, ...more }));

  const cash = BigInt(c.lowest) * UNIT;
  const stub = splitOver(SHARES, cash, c.share * 100).seller;
  const working = steps.now.length > 0 || steps.error !== "";

  const open = (kind: me.Kind) => {
    me.use(kind);
    return press(async () => {
      const own = kind === "passkey";
      plan([...(own ? [MAKE_WALLET] : []), SAY.shares, SAY.approve, SAY.list]);
      if (own) await run(MAKE_WALLET, me.makePasskey);
      await run(SAY.shares, () => me.getShares(true));
      await run(SAY.approve, me.approved);
      let id = 0;
      await run(SAY.list, async () => {
        const r = await me.list(c);
        id = r.id;
        return r.hash;
      });
      router.push(`/sale/${id}`);
    });
  };

  return (
    <div className="locked" data-busy={busy !== ""}>
      <article>
        <h2>Your terms for 100 test shares</h2>
        <div className="set one">
          {QUARTERLY !== "" && (
            <fieldset>
              <legend>The fund you are stuck in</legend>
              {([false, true] as const).map((q) => (
                <label key={String(q)} data-on={c.quarterly === q}>
                  <input type="radio" name="fund" checked={c.quarterly === q} onChange={() => set({ quarterly: q })} />
                  {q ? "Lets out 40 shares a quarter" : "Pays when you say"}
                </label>
              ))}
            </fieldset>
          )}
          <Slider name="Lowest bid" value={c.lowest} range={CHOICES.lowest} show={`${c.lowest} TUSD`} set={(lowest) => set({ lowest })} />
          <Slider name="Your share of the rest" value={c.share} range={CHOICES.share} show={`${c.share}%`} set={(share) => set({ share })} />
          <Slider
            name="Interest for the buyer"
            value={c.interest}
            range={CHOICES.interest}
            show={`${c.interest}% a year`}
            set={(interest) => set({ interest })}
          />
          <fieldset>
            <legend>Bidding is open for</legend>
            {CHOICES.hours.map((h) => (
              <label key={h} data-on={c.hours === h}>
                <input type="radio" name="hours" checked={c.hours === h} onChange={() => set({ hours: h })} />
                {h === 1 ? "1 hour" : left(h * 3_600).replace("24 hours", "1 day")}
              </label>
            ))}
          </fieldset>
        </div>
      </article>
      <article className="result">
        <h2>If somebody bids your lowest</h2>
        <p className="figure">
          <span className="num">{money(cash)}</span> TUSD at once
        </p>
        <p>
          And up to <b className="num">{money(stub)}</b> TUSD more from your stub, if the fund pays 100%, before
          interest.{c.quarterly && " The buyer waits three quarters for it, and you do not wait for the first part."}
        </p>
        {working ? (
          <Progress steps={steps} />
        ) : (
          <>
            <button className="main" onClick={() => void open("instant")} disabled={busy !== ""}>
              {busy || "Open my sale"}
            </button>
            {passkey && (
              <button onClick={() => void open("passkey")} disabled={busy !== ""}>
                Open it with your fingerprint or face
              </button>
            )}
          </>
        )}
        {!working && <p className="small">You get a page to send to buyers. Test money only, and the fund is ours.</p>}
      </article>
    </div>
  );
}

function Slider({
  name,
  value,
  range,
  show,
  set,
}: {
  name: string;
  value: number;
  range: { from: number; to: number; step: number };
  show: string;
  set: (n: number) => void;
}) {
  return (
    <label className="slide">
      <span>
        {name} <b className="num">{show}</b>
      </span>
      <input
        type="range"
        min={range.from}
        max={range.to}
        step={range.step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        aria-valuetext={show}
      />
    </label>
  );
}
