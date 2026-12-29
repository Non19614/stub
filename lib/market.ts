// The rules for sales between two visitors. No network and no browser, so that
// tests/unit/market.test.ts can hold them to what the contract does.

import { CASH_CODE, CUTOFF_SECS, RATE_BPS, SELLER_BPS, UNIT, money } from "./demo";

/** What a seller may choose. Amounts are for 100 test shares. */
export const CHOICES = {
  /** Lowest first bid, in whole TUSD. */
  lowest: { from: 30, to: 95, step: 1, first: 70 },
  /** The seller's part of anything above what the buyer is owed, in percent. */
  share: { from: 10, to: 90, step: 10, first: SELLER_BPS / 100 },
  /** Yearly interest for the buyer, in percent. */
  interest: { from: 0, to: 25, step: 1, first: RATE_BPS / 100 },
  /** How long bidding stays open. */
  hours: [1, 24, 168],
} as const;

export interface Chosen {
  lowest: number;
  share: number;
  interest: number;
  hours: number;
  /** Sell shares of the fund that lets out a few each quarter: lib/quarterly.ts. */
  quarterly: boolean;
}
export const FIRST: Chosen = {
  lowest: CHOICES.lowest.first,
  share: CHOICES.share.first,
  interest: CHOICES.interest.first,
  hours: CHOICES.hours[1],
  quarterly: false,
};

/** The seller's choices as the contract wants them. `now` is in seconds. */
export function ownTerms(c: Chosen, now: number) {
  const inside = (n: number, r: { from: number; to: number }) => Number.isInteger(n) && n >= r.from && n <= r.to;
  const fits =
    inside(c.lowest, CHOICES.lowest) &&
    inside(c.share, CHOICES.share) &&
    inside(c.interest, CHOICES.interest) &&
    (CHOICES.hours as readonly number[]).includes(c.hours);
  if (!fits) throw new Error("Those terms are not on offer.");
  const bidsClose = now + c.hours * 3_600;
  return {
    lowest: BigInt(c.lowest) * UNIT,
    sellerBps: c.share * 100,
    rateBps: c.interest * 100,
    bidsClose,
    sellerCutoff: bidsClose + CUTOFF_SECS,
  };
}

/** The lowest bid the contract takes now: `next_bid` in contracts/sale, 1% more, rounded up. */
export const nextBid = (lowest: bigint, best: bigint): bigint =>
  best === 0n ? lowest : best + (best + 99n) / 100n;

/** The same in whole cents, which is what a visitor can type. */
export function nextCents(lowest: bigint, best: bigint): bigint {
  const cent = UNIT / 100n;
  return ((nextBid(lowest, best) + cent - 1n) / cent) * cent;
}

/** What somebody typed, in the contract's units. Null if it is not an amount. */
export function typed(text: string): bigint | null {
  const m = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(text.trim());
  return m ? BigInt(m[1]!) * UNIT + (BigInt((m[2] ?? "").padEnd(2, "0")) * UNIT) / 100n : null;
}

/** Why the contract would refuse this bid, or "" if it would take it. */
export function whyNot(bid: bigint | null, lowest: bigint, best: bigint, purse: bigint): string {
  const least = nextCents(lowest, best);
  if (bid === null) return "Type an amount, such as 82.50.";
  if (bid < least) return `The lowest bid now is ${money(least)} ${CASH_CODE}.`;
  if (bid > purse) return `A test wallet has ${money(purse)} ${CASH_CODE}.`;
  return "";
}

/** "3 days", "5 hours", "12 minutes". */
export function left(seconds: number): string {
  const [n, unit] =
    seconds >= 172_800
      ? [Math.floor(seconds / 86_400), "day"]
      : seconds >= 7_200
        ? [Math.floor(seconds / 3_600), "hour"]
        : [Math.max(1, Math.floor(seconds / 60)), "minute"];
  return `${n} ${unit}${n === 1 ? "" : "s"}`;
}
