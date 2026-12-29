// What a Stub sale would have paid on a real fund's payouts. It follows `do_settle`
// in contracts/sale/src/lib.rs: interest first, then what the buyer paid, then the
// rest is split. Whole numbers only, rounded down like the contract. No Stub buyer
// existed, so the bid and the split are always somebody's assumption.

import type { Fact } from "./cases";
import { YEAR, splitOver } from "./quote";

/** 1 dollar. The filings give up to 8 decimals. */
export const DOLLAR = 100_000_000n;
const INTEREST_UNIT = 10_000n * BigInt(YEAR);

export function units(amount: string): bigint {
  const [whole = "0", part = ""] = amount.split(".");
  if (part.length > 8) throw new Error(`${amount} has too many decimals`);
  return BigInt(whole) * DOLLAR + BigInt(part.padEnd(8, "0"));
}
/** Dollars and cents, rounded down. */
export function dollars(n: bigint): string {
  const cents = n / (DOLLAR / 100n);
  return `$${cents / 100n}.${(cents % 100n).toString().padStart(2, "0")}`;
}
const at = (day: string): number => Date.parse(`${day}T00:00:00Z`) / 1000;
export const sum = (paid: readonly Fact[]): bigint => paid.reduce((a, p) => a + units(p.amount), 0n);

export interface Replay {
  rows: { day: string; paid: bigint; buyer: bigint; seller: bigint }[];
  /** Cash at the sale, then what the stub paid. */
  cash: bigint;
  stub: bigint;
  total: bigint;
  buyer: bigint;
}

/** Interest is counted from `start`, the day the cash is taken to be paid. */
export function replay(bid: bigint, sellerBps: number, rateBps: number, start: string, paid: readonly Fact[]): Replay {
  let principal = bid;
  let raw = 0n;
  let then = at(start);
  const rows = paid.map((p) => {
    raw += principal * BigInt(rateBps) * BigInt(at(p.day) - then);
    then = at(p.day);
    const got = units(p.amount);
    const due = raw / INTEREST_UNIT;
    const split = splitOver(got, principal + due, sellerBps);
    if (got >= principal + due) {
      principal = 0n;
      raw = 0n;
    } else {
      const toInterest = got < due ? got : due;
      raw -= toInterest * INTEREST_UNIT;
      principal -= got - toInterest;
    }
    return { day: p.day, paid: got, ...split };
  });
  const stub = rows.reduce((a, r) => a + r.seller, 0n);
  return { rows, cash: bid, stub, total: bid + stub, buyer: rows.reduce((a, r) => a + r.buyer, 0n) };
}

/**
 * The highest bid, in whole cents, at which a buyer earns at least the same return as by
 * buying outright for `offer` and keeping everything. A fair price for a share with a stub.
 */
export function sameReturnBid(offer: bigint, sellerBps: number, rateBps: number, start: string, paid: readonly Fact[]): bigint {
  const all = sum(paid);
  for (let bid = offer; bid > 0n; bid -= DOLLAR / 100n) {
    if (replay(bid, sellerBps, rateBps, start, paid).buyer * offer >= all * bid) return bid;
  }
  return 0n;
}

/** The lowest bid, in whole cents, that is at least as good as selling outright. */
export function lowestBid(offer: bigint, sellerBps: number, rateBps: number, start: string, paid: readonly Fact[]): bigint {
  for (let bid = DOLLAR / 100n; bid < offer; bid += DOLLAR / 100n) {
    if (replay(bid, sellerBps, rateBps, start, paid).total >= offer) return bid;
  }
  return offer;
}
