// The demo's fixed numbers, shared by the page, the server and the scripts.
// Amounts are in the smallest unit; 1 TUSD or 1 share = 10,000,000 units.

export const SHARE_CODE = "TFUND";
export const CASH_CODE = "TUSD";

export const UNIT = 10_000_000n;
export const SHARES = 100n * UNIT;
export const LOWEST = 70n * UNIT;
/** What our two test buyers bid. The page says they are ours. */
export const BIDS = [75n * UNIT, 80n * UNIT] as const;
/** What a visitor who buys may bid, in whole TUSD. Our test seller takes any of these. */
export const MY_BID = { from: 70, to: 95, first: 80 } as const;
/** Test cash given to a visitor who buys, if they have less. */
export const BUYER_CASH = 100n * UNIT;
export const RATE_BPS = 1_000;
export const SELLER_BPS = 5_000;
/** The contract's rules, for the page. The first contract lacks them: see m2.ts. */
export const BID_RULES = {
  raise: "Each new bid must be at least 1% higher.",
  day: "For 24 hours after bidding closes, only the seller can accept or cancel. Then anyone can cancel.",
  lost: "If the issuer takes the shares back after a sale, the buyer bears the loss and the seller keeps the cash. If it happens before the sale, the bidder can take their money back at once.",
} as const;

/** Bidding stays open for an hour; the seller may cash out a day after that. */
export const BID_SECS = 3_600;
export const CUTOFF_SECS = 24 * 3_600;
/** What the visitor may ask the test fund to pay. */
export const PAYOUTS = [100, 85, 70, 38] as const;
/** The same for the fund that people are stuck in: contracts/stated. */
export const STUCK_PAYOUTS = [100, 80, 60] as const;
/** Runs one test wallet may start. */
export const MAX_RUNS = 8;

/** Two decimals, rounded down, so the page never promises more than is paid. */
export function money(n: bigint): string {
  const cents = n / (UNIT / 100n);
  return `${cents / 100n}.${(cents % 100n).toString().padStart(2, "0")}`;
}
