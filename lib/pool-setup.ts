// Makes the lenders' pools and the funds whose shares they buy. Run once, by scripts/deploy.ts.

import { allowCall, approvalCall } from "./calls";
import { UNIT } from "./demo";
import { deployWasm, type Deployment } from "./deploy";
import { BLEND, BLEND_USDC, STATED, LOWER, STEADY, STUCK, depositCall, limitsVal, type Offer } from "./pool";
import { borrow, lender } from "./pool-keeper";
import { quarterlyRules } from "./quarterly";
import { addr, i128, sendCall, type Keypair } from "./stellar";

/**
 * What a pool starts with. All of it is test USDC, which everybody on testnet shares and which can
 * run short, so this is enough for a few sales and no more. A pool spends at most half on one sale.
 */
const START = { pool: 60n * UNIT, fund: 100n * UNIT, gifts: 40n * UNIT } as const;

/** A fund that pays in Blend's test USDC, and a pool that buys its shares. `made` is a fund from an earlier try. */
async function add(issuer: Keypair, d: Deployment, o: Offer, made?: string, dir?: string): Promise<{ pool: string; fund: string }> {
  const now = Math.floor(Date.now() / 1000);
  const stuck = o.kind === "stuck";
  const fund =
    made ??
    (stuck
      ? await deployWasm(issuer, "stated", [addr(issuer.publicKey()), addr(d.shares), addr(BLEND_USDC), i128(STATED.bps)], dir)
      : await deployWasm(issuer, "quarterly", [quarterlyRules(d.shares, BLEND_USDC, now)], dir));
  await sendCall(issuer, allowCall(d.shares, fund, true));
  await sendCall(issuer, approvalCall(d.stub, "approve", fund, d.shares, BLEND_USDC));
  const pool = await deployWasm(issuer, stuck ? "discount" : "pool", [addr(d.stub), addr(BLEND), addr(fund), limitsVal(o)], dir);
  const first = await lender();
  await borrow([
    [fund, START.fund],
    [first.publicKey(), START.pool + START.gifts],
  ]);
  await sendCall(first, depositCall(pool, first.publicKey(), START.pool), true);
  return { pool, fund };
}

/** For the fund with a fixed price. */
export async function addPool(issuer: Keypair, d: Deployment, dir?: string): Promise<Deployment> {
  const { pool, fund } = await add(issuer, d, STEADY, d.poolFund, dir);
  return { ...d, pool, poolFund: fund };
}
/** For the fund that people are stuck in. */
export async function addStuckPool(issuer: Keypair, d: Deployment, dir?: string): Promise<Deployment> {
  const { pool, fund } = await add(issuer, d, STUCK, d.stuckFund, dir);
  return { ...d, stuckPool: pool, stuckFund: fund };
}
/** A second pool for that same fund, which pays 60%. The fund is approved already, so this needs no more than a wallet. */
export async function addLowerPool(issuer: Keypair, d: Deployment, dir?: string): Promise<Deployment> {
  const pool60 = await deployWasm(issuer, "discount", [addr(d.stub), addr(BLEND), addr(d.stuckFund!), limitsVal(LOWER)], dir);
  const first = await lender();
  await borrow([[first.publicKey(), START.pool]]);
  await sendCall(first, depositCall(pool60, first.publicKey(), START.pool), true);
  return { ...d, pool60 };
}
