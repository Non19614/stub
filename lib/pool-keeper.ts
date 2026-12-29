// Node only. Keeps the lenders' pool going: brings in what the fund pays, and supplies
// test USDC. Nobody can mint Blend's test USDC, so ours is borrowed from
// Blend itself, against test XLM from the faucet.

import { transferCall } from "./calls";
import { UNIT } from "./demo";
import { lenderKey, poolKey } from "./keys";
import {
  BLEND,
  BLEND_USDC,
  BLEND_USDC_ISSUER,
  HAS_POOL,
  POOL_FUND,
  collectCall,
  readBought,
  readPool,
} from "./pool";
import { readRules, windowAt } from "./quarterly";
import { Address, Asset, Keypair, NETWORK, Operation, accountExists, addr, balance, friendbot, friendbotFor, nativeToScVal, send, sendCall, xdr } from "./stellar";

const USDC = new Asset("USDC", BLEND_USDC_ISSUER);
/** Blend's names for "supply collateral" and "borrow". */
const [COLLATERAL, BORROW] = [2, 4];
const request = (type: number, token: string, n: bigint): xdr.ScVal =>
  nativeToScVal(
    { address: new Address(token), amount: n, request_type: type },
    { type: { address: ["symbol", "address"], amount: ["symbol", "i128"], request_type: ["symbol", "u32"] } },
  );

/** Test USDC for these addresses, from a new account that borrows it. */
export async function borrow(to: [string, bigint][]): Promise<void> {
  const by = await friendbot();
  await send(by, Operation.changeTrust({ asset: USDC }), { soroban: false });
  const me = addr(by.publicKey());
  const total = to.reduce((a, [, n]) => a + n, 0n);
  const requests = [
    request(COLLATERAL, Asset.native().contractId(NETWORK), 9_900n * UNIT),
    request(BORROW, BLEND_USDC, total),
  ];
  await sendCall(by, { contract: BLEND, fn: "submit", args: [me, me, me, xdr.ScVal.scvVec(requests)] }, true);
  for (const [who, n] of to) await sendCall(by, transferCall(BLEND_USDC, by.publicKey(), who, n));
}

/** Our own test lender: the pool's first, and the one who gives visitors test USDC. */
export async function lender(): Promise<Keypair> {
  const key = lenderKey();
  if (!(await accountExists(key.publicKey()))) await friendbotFor(key.publicKey());
  const can = await balance(BLEND_USDC, key.publicKey()).then(() => true, () => false);
  if (!can) await send(key, Operation.changeTrust({ asset: USDC }), { soroban: false });
  return key;
}

/** Refill when there is less than this, by this much. */
const LOW = { fund: 300n * UNIT, gifts: 100n * UNIT } as const;
const REFILL = { fund: 1_000n * UNIT, gifts: 400n * UNIT } as const;

/** This many at a time, each paid for by another account of ours. */
const TOGETHER = 8;

/** Bring in what the fund pays now. Anyone can do this from the page as well. */
async function collectAll(): Promise<string[]> {
  const [rules, { sales }] = await Promise.all([readRules(POOL_FUND), readPool()]);
  const due = (await readBought(sales, 100)).filter((b) => b.face > 0n);
  const did: string[] = [];
  for (let i = 0; i < due.length; i += TOGETHER) {
    const { open, changesIn } = windowAt(rules, Math.floor(Date.now() / 1000));
    if (!open || changesIn < 20) break; // the rest next time
    const some = due.slice(i, i + TOGETHER);
    // One that fails, because its shares are frozen for instance, does not stop the others.
    const done = await Promise.allSettled(some.map((b, n) => sendCall(poolKey(n), collectCall(b.id), true)));
    done.forEach((d, n) => did.push(`${d.status === "fulfilled" ? "collected" : "could not collect"} sale ${some[n]!.id} for the pool`));
  }
  return did;
}

/** Returns what it did, in words. Safe to run at any time. */
export async function keepPool(): Promise<string[]> {
  if (!HAS_POOL) return [];
  const did = await collectAll();
  const gives = (await lender()).publicKey();
  const [fund, gifts] = await Promise.all([balance(BLEND_USDC, POOL_FUND), balance(BLEND_USDC, gives)]);
  if (fund < LOW.fund || gifts < LOW.gifts) {
    await borrow([
      [POOL_FUND, REFILL.fund],
      [gives, REFILL.gifts],
    ]);
    did.push("borrowed more test USDC from Blend for the pool's test fund");
  }
  return did;
}
