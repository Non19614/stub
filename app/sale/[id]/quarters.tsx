"use client";

// A sold sale in the fund that lets out a few shares each quarter: how long until the
// window opens or shuts, what each quarter still pays and to whom, and the cash-out.

import type { OwedView, SaleView } from "../../../lib/calls";
import { BIDS, UNIT } from "../../../lib/demo";
import { POOL } from "../../../lib/pool";
import { moneyOf } from "../../../lib/money";
import { payments, windowAt, type Rules } from "../../../lib/quarterly";
import { inTime, useClock } from "../../clock";
import * as me from "../../wallet";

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
  /** Who does it: the visitor, our test buyer because the seller asked, or the pool because anyone asked. */
  cashOut: (n: bigint, pays: bigint, by: "visitor" | "ours" | "pool") => void;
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
  const pool = POOL !== "" && sale.claim === POOL;
  const ours = mine && !isBuyer && !pool && bid === BIDS[1];
  // Both: the fund's last answer can be from before the window shut.
  const ok = inTime(rules, now);
  const can = n > 0n && ok.can;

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
                : ok.wait <= rules.window / 2
                  ? "The window has just opened. One moment."
                  : `The window shuts in ${wait}, too soon for a transaction. The next one opens in ${rules.every - rules.window + changesIn} seconds.`
              : `The window is shut. It opens in ${wait}.`}
      </p>
      {(isBuyer || ours || pool) && (
        <button className="main" disabled={busy || !can} onClick={() => cashOut(n, pays, pool ? "pool" : isBuyer ? "visitor" : "ours")}>
          {!can
            ? "Waiting for the next quarter"
            : `${pool ? "Collect for the pool:" : isBuyer ? "Cash out" : "Let our test buyer cash out"} ${shares(n)} shares for ${cur.show(pays)} ${cur.code}`}
        </button>
      )}
      {pool && (
        <p className="small">The lenders&apos; pool bought this one. Anyone can press this, and the cash goes to the pool.</p>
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
