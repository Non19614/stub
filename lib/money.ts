// The kinds of test money a sale can be priced in: our own TUSD, Circle's testnet USDC,
// which can come from another chain, and the test USDC that Blend lends.

import live from "../deployment.json";
import { CASH_CODE, SHARES, money } from "./demo";
import type { Deployment } from "./deploy";
import { BLEND_USDC, OFFERS } from "./pool";

const deployment: Deployment = live;

/** Circle's testnet USDC on Stellar. */
export const USDC_ISSUER = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";
export const USDC = "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA";

export interface Money {
  code: string;
  token: string;
  /** The test fund that pays in it. Empty if this site has none. */
  fund: string;
  /** How many shares one demo sale in it has. */
  shares: bigint;
  show: (n: bigint) => string;
}

/** Up to four decimals, rounded down: these sales are only a few cents. */
const cents = (n: bigint): string => {
  const parts = n / 1000n;
  const after = (parts % 10_000n).toString().padStart(4, "0").replace(/0{1,2}$/, "");
  return `${parts / 10_000n}.${after}`;
};

export const TUSD: Money = {
  code: CASH_CODE,
  token: deployment.cash,
  fund: deployment.fund,
  shares: SHARES,
  show: money,
};
/** A tenth of a share, so that one visit to the faucet lasts for hundreds of sales. */
export const FROM_ARC: Money = {
  code: "USDC",
  token: USDC,
  fund: deployment.usdcFund ?? "",
  shares: SHARES / 1000n,
  show: cents,
};
/** Blend's own test USDC, which the lenders' pool pays with. */
export const FROM_BLEND: Money = { code: "USDC", token: BLEND_USDC, fund: OFFERS[0]?.fund ?? "", shares: SHARES / 10n, show: money };
/** What our test buyer sends from Arc, in Stellar's 7 decimals: 0.08 USDC. */
export const ARC_BID = 800_000n;
export const ARC_LOWEST = 700_000n;

export const moneyOf = (token: string): Money => (token === USDC ? FROM_ARC : token === BLEND_USDC ? FROM_BLEND : TUSD);
/** Whether this site can show a bid from another chain. */
export const HAS_ARC = FROM_ARC.fund !== "";
