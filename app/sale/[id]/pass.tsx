"use client";

// Gap 7: pass on the buyer's claim or the seller's stub. The owner offers it to
// one wallet. That wallet sees the live numbers here, and what it signs says that
// the contract must refuse if they get worse before it arrives.

import { useState } from "react";
import type { OwedView, Part, SaleView } from "../../../lib/calls";
import { UNIT } from "../../../lib/demo";
import { moneyOf } from "../../../lib/money";
import type { Plan } from "../../steps";
import * as me from "../../wallet";
import type { Needs } from "./view";

const CENT = UNIT / 100n;
const WHAT = {
  claim: "the buyer's claim",
  stub: "the stub",
} as const;
/** The testnet's own form for an address: an account, or a passkey wallet. */
const ADDRESS = /^[GC][A-Z2-7]{55}$/;
const step = (key: string, doing: string, done: string): Plan => ({ key, todo: doing, doing, done });

export function Pass({
  id,
  sale,
  owed,
  offers,
  act,
  busy,
}: {
  id: number;
  sale: SaleView;
  owed: OwedView;
  offers: Record<Part, string>;
  act: (p: Plan, go: () => Promise<string>, needs?: Needs) => void;
  busy: boolean;
}) {
  const [to, setTo] = useState("");
  const [mine, setMine] = useState(me.address());
  const there = owed.shares ?? sale.left;
  const good = ADDRESS.test(to) && to !== mine;
  const offered = (["claim", "stub"] as const).filter((p) => mine && offers[p] === mine);
  const owned = (["claim", "stub"] as const).filter((p) => mine && sale[p] === mine);

  const getAddress = () =>
    act(step("wallet", "Making your test wallet", "Your test wallet is ready"), async () => {
      setMine(me.address());
      return "";
    });

  return (
    <>
      {offered.map((part) => {
        // A cent of room, because interest goes on while you read.
        const limit = part === "claim" ? owed.total : owed.total + CENT;
        return (
          <section key={part} data-offer={part}>
            <h2>You are offered {WHAT[part]}</h2>
            <p>These numbers are live. Look before you take it.</p>
            <dl className="facts-list">
              <div data-strong="true">
                <dt>The buyer is owed now</dt>
                <dd className="num" data-owed={owed.total.toString()}>
                  {moneyOf(sale.cash).show(owed.total)} {moneyOf(sale.cash).code}
                </dd>
              </div>
              <div>
                <dt>Shares still there</dt>
                <dd className="num">{(Number(there) / 1e7).toString()}</dd>
              </div>
            </dl>
            <p>
              {part === "stub"
                ? `The buyer is paid that first. You get ${sale.sellerBps / 100}% of anything the fund pays above it, which may be nothing.`
                : "You are paid that first, if the fund pays enough. If the issuer takes the shares, you bear the loss."}
            </p>
            <button
              className="main"
              disabled={busy || owed.frozen}
              onClick={() =>
                act(step("take", `Taking ${WHAT[part]}`, `You own ${WHAT[part]} now`), () =>
                  me.take(id, part, there, limit),
                )
              }
            >
              {`Take ${WHAT[part]}`}
            </button>
            <p className="small">If the numbers get worse first, the contract refuses.</p>
          </section>
        );
      })}
      {owned.map((part) => (
        <section key={part} data-own={part}>
          <h2>Pass on {WHAT[part]}</h2>
          {offers[part] ? (
            <>
              <p>
                Offered to <span className="num">{offers[part].slice(0, 6)}…{offers[part].slice(-6)}</span>.
                Send them this page. It is yours until they take it.
              </p>
              <button
                disabled={busy}
                onClick={() =>
                  act(step("back", "Taking the offer back", "You took the offer back"), () =>
                    me.offer(id, part, ""),
                  )
                }
              >
                Take the offer back
              </button>
            </>
          ) : (
            <>
              <p>
                Offer it to another approved test wallet. They see what is owed before they take it.
                Money you were already paid stays yours.
              </p>
              <label className="field">
                Their address
                <input
                  value={to}
                  onChange={(e) => setTo(e.target.value.trim())}
                  spellCheck={false}
                  autoComplete="off"
                  placeholder="G… or C…"
                />
              </label>
              <button
                disabled={busy || !good}
                onClick={() =>
                  act(step("offer", `Offering ${WHAT[part]}`, `You offered ${WHAT[part]}`), () =>
                    me.offer(id, part, to),
                  )
                }
              >
                Offer it
              </button>
            </>
          )}
        </section>
      ))}
      {owned.length === 0 && offered.length === 0 && (
        <section>
          <h2>Is someone passing you this stub?</h2>
          {mine ? (
            <>
              <p>Give them your test wallet&apos;s address. The offer will show up here.</p>
              <p className="num address" data-address>
                {mine}
              </p>
            </>
          ) : (
            <>
              <p>You need a test wallet to receive it.</p>
              <button disabled={busy} onClick={getAddress}>
                Make my test wallet
              </button>
            </>
          )}
        </section>
      )}
    </>
  );
}
