// Node only. Keeps the lenders' pools going: brings in what the funds pay, and supplies
// test USDC. Nobody can mint Blend's test USDC, so ours is borrowed from
// Blend itself, against test XLM from the faucet.

import { readSale, setDeskCall, transferCall } from "./calls";
import { UNIT } from "./demo";
import live from "../deployment.json";
import { issuerKey, lenderKey, poolKey } from "./keys";
import { BLEND, BLEND_USDC, BLEND_USDC_ISSUER, HAS_POOL, OFFERS, collectCall, depositCall, paysOf, readBought, readPool, type Offer } from "./pool";
import { readRules, windowAt } from "./quarterly";
import { Address, Asset, Keypair, NETWORK, Operation, accountExists, addr, balance, friendbot, friendbotFor, nativeToScVal, send, sendCall, u32, view, xdr } from "./stellar";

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
const LOW = { fund: 300n * UNIT, gifts: 200n * UNIT, pool: 150n * UNIT } as const;
const REFILL = { fund: 1_000n * UNIT, gifts: 1_000n * UNIT, pool: 500n * UNIT } as const;

/** Seconds a visitor has to say what our test fund pays. */
const PATIENCE = 900;

/** This many at a time, each paid for by another account of ours. */
const TOGETHER = 8;

/** Do this for each, some at a time. One that fails, because its shares are frozen for instance, does not stop the others. */
async function collect(o: Offer, ids: number[], go: () => boolean = () => true): Promise<string[]> {
  const did: string[] = [];
  for (let i = 0; i < ids.length && go(); i += TOGETHER) {
    const some = ids.slice(i, i + TOGETHER);
    const done = await Promise.allSettled(some.map((id, n) => sendCall(poolKey(n), collectCall(o.pool, id), true)));
    done.forEach((d, n) => did.push(`${d.status === "fulfilled" ? "collected" : "could not collect"} sale ${some[n]} for the ${paysOf(o)}% pool`));
  }
  return did;
}

/** Bring in what a fund pays now. Anyone can do this from the page as well. */
async function collectAll(o: Offer): Promise<string[]> {
  const { sales } = await readPool(o);
  const due = (await readBought(o, sales, 100)).filter((b) => b.waits > 0n).map((b) => b.id);
  if (o.kind === "steady") {
    const rules = await readRules(o.fund);
    return collect(o, due, () => {
      const { open, changesIn } = windowAt(rules, Math.floor(Date.now() / 1000));
      return open && changesIn >= 20; // the rest next time
    });
  }
  // Here the visitor says what our test fund pays. If they left without saying, it pays
  // all of it, so that the lenders' cash does not wait for ever.
  const ready: number[] = [];
  for (const id of due) {
    const [s, pays] = await Promise.all([readSale(live.stub, id), view(o.fund, "pays", u32(id))]);
    if (pays == null && s && s.acceptedAt + PATIENCE < Date.now() / 1000) {
      await sendCall(issuerKey(), setDeskCall(o.fund, id, true, 10_000));
      ready.push(id);
    } else if (pays != null) ready.push(id);
  }
  return collect(o, ready);
}

/** Returns what it did, in words. Safe to run at any time. */
export async function keepPool(): Promise<string[]> {
  if (!HAS_POOL) return [];
  const did: string[] = [];
  for (const o of OFFERS) did.push(...(await collectAll(o)));
  const from = await lender();
  const gives = from.publicKey();
  const needs: [string, bigint][] = [];
  if ((await balance(BLEND_USDC, gives)) < LOW.gifts) needs.push([gives, REFILL.gifts]);
  for (const fund of new Set(OFFERS.map((o) => o.fund))) {
    if ((await balance(BLEND_USDC, fund)) < LOW.fund) needs.push([fund, REFILL.fund]);
  }
  // One account can borrow about 2,000, so each need gets its own.
  for (const need of needs) {
    await borrow([need]);
    did.push(`borrowed ${need[1] / UNIT} test USDC from Blend`);
  }
  // A fund that pays little costs the lenders money, and visitors choose what it pays.
  for (const o of OFFERS) {
    const p = await readPool(o);
    if (p.inBlend + p.low >= LOW.pool) continue;
    await borrow([[gives, REFILL.pool]]);
    await sendCall(from, depositCall(o.pool, gives, REFILL.pool), true);
    did.push(`our test lender put ${REFILL.pool / UNIT} in the ${paysOf(o)}% pool`);
  }
  return did;
}
