// What each side gets from ONE payout, in the same whole-number arithmetic as
// `quote` in contracts/sale/src/lib.rs. The live test compares the two.
//
// Only correct before the first payout. A payout changes what the buyer is still
// owed, and the fund opening or shutting stops or restarts interest, so once
// anything has been paid read the live amount with `readOwed` (lib/calls.ts) and
// split it with `splitOver`.

export const YEAR = 365 * 24 * 3600;

export interface Split {
  /** Cash to the buyer. */
  buyer: bigint;
  /** The seller's stub. */
  seller: bigint;
}

/** Split one payout of `received`, given what the buyer is `owed` right then. */
export function splitOver(received: bigint, owed: bigint, sellerBps: number): Split {
  const over = received > owed ? received - owed : 0n;
  const seller = (over * BigInt(sellerBps)) / 10_000n;
  return { buyer: received - seller, seller };
}

/** One payout of `received`, `elapsedSecs` after a bid of `bid` was accepted. */
export function quote(
  bid: bigint,
  rateBps: number,
  sellerBps: number,
  elapsedSecs: number,
  received: bigint,
): Split {
  const interest = (bid * BigInt(rateBps) * BigInt(elapsedSecs)) / (10_000n * BigInt(YEAR));
  return splitOver(received, bid + interest, sellerBps);
}
