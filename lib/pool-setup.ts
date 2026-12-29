// Makes the lenders' pool and the fund whose shares it buys. Run once, by scripts/deploy.ts.

import { allowCall, approvalCall } from "./calls";
import { UNIT } from "./demo";
import { deployWasm, type Deployment } from "./deploy";
import { BLEND, BLEND_USDC, depositCall, limitsVal } from "./pool";
import { borrow, lender } from "./pool-keeper";
import { quarterlyRules } from "./quarterly";
import { addr, sendCall, type Keypair } from "./stellar";

/** What the pool starts with. All of it is test USDC. */
const START = { pool: 500n * UNIT, fund: 1_000n * UNIT, gifts: 400n * UNIT } as const;

/** A quarterly fund that pays in Blend's test USDC, and a pool that buys its shares. */
export async function addPool(issuer: Keypair, d: Deployment, dir?: string): Promise<Deployment> {
  const now = Math.floor(Date.now() / 1000);
  const poolFund = d.poolFund ?? (await deployWasm(issuer, "quarterly", [quarterlyRules(d.shares, BLEND_USDC, now)], dir));
  await sendCall(issuer, allowCall(d.shares, poolFund, true));
  await sendCall(issuer, approvalCall(d.stub, "approve", poolFund, d.shares, BLEND_USDC));
  const pool = await deployWasm(issuer, "pool", [addr(d.stub), addr(BLEND), addr(poolFund), limitsVal()], dir);
  const first = await lender();
  await borrow([
    [poolFund, START.fund],
    [first.publicKey(), START.pool + START.gifts],
  ]);
  await sendCall(first, depositCall(first.publicKey(), START.pool, pool), true);
  return { ...d, poolFund, pool };
}
