"use client";

// A sold sale in the fund that lets out a few shares each quarter: how long until the
// window opens or shuts, what each quarter still pays and to whom, and the cash-out.

import { useEffect, useState } from "react";
import type { OwedView, SaleView } from "../../../lib/calls";
import { BIDS, UNIT } from "../../../lib/demo";
import { moneyOf } from "../../../lib/money";
import { payments, windowAt, type Rules } from "../../../lib/quarterly";
import * as me from "../../wallet";

/** A transaction can need this long, so do not start one just before the window shuts. */
const TOO_LATE = 20;

/** Seconds since 1970 by our server's clock, because a visitor's may be wrong. 0 until the page runs in a browser. */
function useClock(): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    let off = 0;
    void fetch("/icon.svg", { method: "HEAD", cache: "no-store" }).then(
      (r) => {
        const wrong = Date.parse(r.headers.get("date") ?? "") - Date.now();
        if (Math.abs(wrong) > 3_000) off = wrong; // less is only the time the answer took
      },
      () => {},
    );
    const tick = () => setNow(Math.floor((Date.now() + off) / 1000));
    tick();
    const t = setInterval(tick, 1_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function Quarters({
  sale,
  owed,
  bid,
  rules,
  room,
  mine,
  busy,
  cashOut,
}: {
  sale: SaleView;
  owed: OwedView;
  /** What the buyer paid. */
  bid: bigint;
  rules: Rules;
  /** Shares the fund still takes from this sale now, read from the fund. */
  room: bigint;
  /** The visitor is the seller. */
  mine: boolean;
  busy: boolean;
  /** `ours`: our test buyer does it, because the seller asked. */
  cashOut: (n: bigint, pays: bigint, ours: boolean) => void;
}) {
  const now = useClock();
  const cur = moneyOf(sale.cash);
  const there = owed.shares ?? sale.left;
  const n = room < there ? room : there;
  const pays = (n * rules.priceBps) / 10_000n;
  const { open, changesIn } = windowAt(rules, now);
  const wait = `${changesIn} second${changesIn === 1 ? "" : "s"}`;
  const usedUp = open && n === 0n;
  const coming = payments(rules, there, owed.total, sale.sellerBps, n);
  const limit = String(rules.limit / UNIT);

  const isBuyer = me.address() !== "" && sale.claim === me.address();
  // Our server checks that our test buyer really has it: here we only guess from the bid.
  const ours = mine && !isBuyer && bid === BIDS[1];
  // Both: the fund's last answer can be from before the window shut.
  const can = n > 0n && open && changesIn > TOO_LATE;

  return (
    <section className="quarters" data-window={now === 0 ? "" : open ? "open" : "shut"} data-room={n.toString()}>
      <h2>This fund lets out {limit} shares a quarter</h2>
      <p role="status">
        {now === 0
          ? "Reading the fund's clock."
          : usedUp
            ? `This quarter's ${limit} shares are done. The next quarter begins in ${rules.every - rules.window + changesIn} seconds.`
            : open
              ? can
                ? `The window is open for ${wait} more.`
                : `The window shuts in ${wait}, too soon for a transaction. The next one opens in ${rules.every - rules.window + changesIn} seconds.`
              : `The window is shut. It opens in ${wait}.`}
      </p>
      {(isBuyer || ours) && (
        <button className="main" disabled={busy || !can} onClick={() => cashOut(n, pays, !isBuyer)}>
          {!can
            ? "Waiting for the next quarter"
            : `${isBuyer ? "Cash out" : "Let our test buyer cash out"} ${shares(n)} shares for ${cur.show(pays)} ${cur.code}`}
        </button>
      )}
      <table className="count">
        <thead>
          <tr>
            <th scope="col">Quarter</th>
            <th scope="col">Shares</th>
            <th scope="col">To the buyer</th>
            <th scope="col">To the seller&apos;s stub</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">On day one, the seller got {cur.show(bid)}. Since then</th>
            <td data-label="Shares" className="num">{shares(sale.count - sale.left)}</td>
            <td data-label="To the buyer" className="num">{cur.show(sale.paidIn - sale.toSeller)}</td>
            <td data-label="To the seller's stub" className="num">{cur.show(sale.toSeller)}</td>
          </tr>
          {coming.map((p, i) => (
            <tr key={i} data-coming>
              <th scope="row">{name(i, n > 0n)}</th>
              <td data-label="Shares" className="num">{shares(p.shares)}</td>
              <td data-label="To the buyer" className="num">{cur.show(p.buyer)}</td>
              <td data-label="To the seller's stub" className="num">{cur.show(p.stub)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small">
        This test fund is ours. Its quarter lasts {rules.every} seconds, and it buys in the first {rules.window}. The clock
        runs it: nobody can open it early, not even us. Amounts to come are before new interest.
      </p>
    </section>
  );
}

const shares = (n: bigint): string => (n % UNIT ? (Number(n) / Number(UNIT)).toString() : String(n / UNIT));
/** `i` counts the payments still to come; the first may be possible now. */
function name(i: number, openNow: boolean): string {
  const k = openNow ? i : i + 1;
  return k === 0 ? "Now" : k === 1 ? "Next quarter" : `In ${k} quarters`;
}
