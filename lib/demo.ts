// The demo's fixed numbers, shared by the page, the server and the scripts.
// Amounts are in the smallest unit; 1 TUSD or 1 share = 10,000,000 units.

export const SHARE_CODE = "TFUND";
export const CASH_CODE = "TUSD";

export const UNIT = 10_000_000n;
export const SHARES = 100n * UNIT;
export const LOWEST = 70n * UNIT;
/** What our two test buyers bid. The page says they are ours. */
export const BIDS = [75n * UNIT, 80n * UNIT] as const;
export const RATE_BPS = 1_000;
export const SELLER_BPS = 5_000;
/** Bidding stays open for an hour; the seller may cash out a day after that. */
export const BID_SECS = 3_600;
export const CUTOFF_SECS = 24 * 3_600;
/** What the visitor may ask the test fund to pay. */
export const PAYOUTS = [100, 85, 70, 38] as const;
/** Runs one test wallet may start. */
export const MAX_RUNS = 8;

/** Two decimals, rounded down, so the page never promises more than is paid. */
export function money(n: bigint): string {
  const cents = n / (UNIT / 100n);
  return `${cents / 100n}.${(cents % 100n).toString().padStart(2, "0")}`;
}
