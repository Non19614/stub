"use client";

import { useEffect, useState } from "react";
import { M2 } from "../../lib/m2";
import { txLink } from "../../lib/stellar";
import { ATTACKS, asExpected, type Attack } from "../attacks";
import { SAY, soldSale } from "../flow";
import { Progress, useSteps } from "../steps";
import * as me from "../wallet";

interface Verdict {
  refused: boolean;
  hash: string;
}

export function Attacks() {
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({});
  const [busy, setBusy] = useState("");
  // Attacks skip the usual checks, so they are sent by a plain key, not a passkey wallet.
  useEffect(() => {
    me.useOnly("instant");
    return () => me.useOnly(null);
  }, []);
  return (
    <ul className="attacks" data-refused={Object.values(verdicts).filter((v) => v.refused).length}>
      {ATTACKS.map((a) => (
        <Row
          key={a.key}
          attack={a}
          verdict={verdicts[a.key]}
          locked={busy !== "" && busy !== a.key}
          onBusy={(on) => setBusy(on ? a.key : "")}
          onVerdict={(v) => setVerdicts((all) => ({ ...all, [a.key]: v }))}
        />
      ))}
    </ul>
  );
}

function Row(p: {
  attack: Attack;
  verdict: Verdict | undefined;
  locked: boolean;
  onBusy: (on: boolean) => void;
  onVerdict: (v: Verdict) => void;
}) {
  const steps = useSteps();
  const { attack: a, verdict } = p;

  async function go(): Promise<void> {
    p.onBusy(true);
    await steps.press(async () => {
      const approve = M2 ? [SAY.approve] : [];
      const setup = a.needsSale
        ? [SAY.shares, ...approve, SAY.list, SAY.bid(2), SAY.accept]
        : [SAY.shares];
      steps.plan(setup);
      let sale = 0;
      if (a.needsSale) sale = await soldSale(steps);
      else await steps.run(SAY.shares, me.getShares);
      steps.plan([]);
      steps.setBusy("Sending the attack");
      const r = await a.go(sale);
      if (!r.hash) throw new Error("The attack did not reach the testnet. Please try again.");
      if (!r.ok && !asExpected(a, r)) {
        throw new Error("It was refused, but not for the reason we expected.");
      }
      p.onVerdict({ refused: !r.ok, hash: r.hash });
    });
    p.onBusy(false);
  }

  return (
    <li data-attack={a.key}>
      <div>
        <h2>{a.title}</h2>
        <p>{a.plan}</p>
        {a.needsSale && !verdict && (
          <p className="small">This one needs a sale, so the first try takes about 25 seconds.</p>
        )}
      </div>
      <button onClick={() => void go()} disabled={p.locked || steps.busy !== ""}>
        {steps.busy || (verdict ? "Try it again" : a.button)}
      </button>
      <div className="wide">
        <Progress steps={steps} />
        {verdict && steps.busy === "" && (
          <div className={`notice ${verdict.refused ? "safe" : "error"}`} role="status">
            <p>
              <b>{verdict.refused ? "Attack stopped. No money moved." : "It worked. That is a bug, please tell us."}</b>{" "}
              {verdict.refused && a.why}
            </p>
            <a href={txLink(verdict.hash)} target="_blank" rel="noreferrer">
              {verdict.refused ? "See the failed attack on Stellar" : "View the transaction"}
            </a>
          </div>
        )}
      </div>
    </li>
  );
}
