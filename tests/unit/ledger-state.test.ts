// The counting rules, on small made-up files: newest wins, deletions remove,
// archived balances count, the issuer and empty balances do not.
// Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { Address, Asset, Keypair, nativeToScVal, xdr } from "@stellar/stellar-sdk";
import { LedgerState, type Watched } from "../../lib/ledger-state";

const key = (n: number): Keypair => Keypair.fromRawEd25519Seed(Buffer.alloc(32, n) as never);
const issuer = key(1).publicKey();
const [ann, bob, cat] = [2, 3, 4].map((n) => key(n).publicKey()) as [string, string, string];
const TOKEN = new Asset("FUND", issuer).contractId("x");
const POOL = new Asset("POOL", issuer).contractId("x");
const watched: Watched[] = [
  { code: "BOND", issuer, contract: new Asset("BOND", issuer).contractId("x") },
  { code: "FUND", contract: TOKEN },
];

const int = (n: number): Buffer => {
  const b = Buffer.alloc(4);
  b.writeInt32BE(n);
  return b;
};
const long = (n: bigint): Buffer => {
  const b = Buffer.alloc(8);
  b.writeBigInt64BE(n);
  return b;
};
const pk = (g: string): Buffer => Buffer.concat([int(0), Buffer.from(Keypair.fromPublicKey(g).rawPublicKey())]);
const line = (g: string): Buffer => Buffer.concat([pk(g), int(1), Buffer.from("BOND"), pk(issuer)]);
/** type 0 is an entry, 1 a deletion, 2 a new entry, as in the archive. */
const trust = (g: string, n: bigint, type = 0): Buffer =>
  Buffer.concat([int(type), int(9), int(1), line(g), long(n), long(1n << 60n), int(1), int(0), int(0)]);
const untrust = (g: string): Buffer => Buffer.concat([int(1), int(1), line(g)]);

const scKey = (who: string): xdr.ScVal => xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Balance"), new Address(who).toScVal()]);
const contractAt = (c: string): Buffer => Buffer.from(new Address(c).toScAddress().toXdr("raw") as never);
const i128 = (n: bigint): Buffer => Buffer.from(nativeToScVal(n, { type: "i128" }).toXdr("raw") as never);
const held = (who: string, n: bigint, durable = 1, type = 0): Buffer =>
  Buffer.concat([int(type), int(9), int(6), int(0), contractAt(TOKEN), Buffer.from(scKey(who).toXdr("raw") as never), int(durable), i128(n), int(0)]);
const unheld = (who: string): Buffer =>
  Buffer.concat([int(1), int(6), contractAt(TOKEN), Buffer.from(scKey(who).toXdr("raw") as never), int(1)]);

const run = (live: Buffer[], hot: Buffer[] = []): LedgerState => {
  const s = new LedgerState(watched);
  s.start("live");
  live.forEach((r) => s.read(r));
  s.start("hot");
  hot.forEach((r) => s.read(r));
  return s;
};
const of = (s: LedgerState, i: number): Record<string, bigint> =>
  Object.fromEntries([...s.holders(i)].map(([who, h]) => [who, h.amount]));

test("the newest balance counts, not an older one", () => {
  assert.deepEqual(of(run([trust(ann, 5n), trust(ann, 900n)]), 0), { [ann]: 5n });
});
test("a balance that is now zero is not a holder, even if an older file has money", () => {
  assert.deepEqual(of(run([trust(ann, 0n), trust(ann, 900n)]), 0), {});
});
test("a deletion removes every older balance", () => {
  assert.deepEqual(of(run([untrust(ann), trust(ann, 900n), trust(bob, 7n)]), 0), { [bob]: 7n });
});
test("an entry made again after a deletion counts", () => {
  assert.deepEqual(of(run([trust(ann, 3n, 2), untrust(ann), trust(ann, 900n)]), 0), { [ann]: 3n });
});
test("the issuer is not a holder", () => {
  assert.deepEqual(of(run([trust(issuer, 50n), trust(cat, 1n)]), 0), { [cat]: 1n });
});
test("contract tokens: newest wins and deletions remove", () => {
  const s = run([held(ann, 4n), unheld(bob), held(ann, 9n), held(bob, 9n), held(POOL, 2n)]);
  assert.deepEqual(of(s, 1), { [ann]: 4n, [POOL]: 2n });
});
test("temporary entries are not balances", () => {
  assert.deepEqual(of(run([held(ann, 4n, 0)]), 1), {});
});
test("archived balances count and are marked", () => {
  const s = run([held(ann, 4n)], [held(bob, 6n)]);
  assert.deepEqual(of(s, 1), { [ann]: 4n, [bob]: 6n });
  assert.deepEqual([...s.holders(1)].filter(([, h]) => h.archived).map(([who]) => who), [bob]);
});
test("a balance moved out to the archive is counted once", () => {
  assert.deepEqual(of(run([unheld(ann), held(ann, 9n)], [held(ann, 9n)]), 1), { [ann]: 9n });
});
test("a balance restored from the archive is counted once", () => {
  assert.deepEqual(of(run([held(ann, 9n, 1, 2)], [unheld(ann), held(ann, 9n)]), 1), { [ann]: 9n });
});
test("the same balance both live and archived is an error, never two holders", () => {
  assert.throws(() => run([held(ann, 9n)], [held(ann, 9n)]).holders(1), /both/);
});

// --- bids and pools -----------------------------------------------------------
const cash = (n: 4 | 12): Buffer =>
  Buffer.concat([int(n === 4 ? 1 : 2), Buffer.from((n === 4 ? "USDC" : "DOLLARS").padEnd(n, "\0")), pk(cat)]);
const bond = Buffer.concat([int(1), Buffer.from("BOND"), pk(issuer)]);
const xlm = int(0);
/** `who` offers `amount` of `pays` and wants n/d tokens for each one. */
const offer = (id: bigint, pays: Buffer, wants: Buffer, amount: bigint, n: number, d: number): Buffer =>
  Buffer.concat([int(0), int(9), int(2), pk(ann), long(id), pays, wants, long(amount), int(n), int(d), int(0), int(0), int(0)]);
const unoffer = (id: bigint): Buffer => Buffer.concat([int(1), int(2), pk(ann), long(id)]);
const pool = (id: number, a: Buffer, b: Buffer, ra: bigint, rb: bigint): Buffer =>
  Buffer.concat([int(0), int(9), int(5), Buffer.alloc(32, id), int(0), a, b, int(30), long(ra), long(rb), long(1n), long(1n), int(0)]);
const unpool = (id: number): Buffer => Buffer.concat([int(1), int(5), Buffer.alloc(32, id)]);

test("a bid says who pays what, and how many tokens they want", () => {
  const s = run([offer(1n, cash(4), bond, 500n, 9, 10), offer(2n, xlm, bond, 70n, 1, 4)]);
  assert.deepEqual(s.bids, [
    { seller: ann, token: 0, pays: `USDC-${cat}`, amount: 500n, tokensPerUnit: 0.9 },
    { seller: ann, token: 0, pays: "XLM", amount: 70n, tokensPerUnit: 0.25 },
  ]);
});
test("an offer that sells the token is not a bid", () => {
  assert.deepEqual(run([offer(1n, bond, xlm, 500n, 1, 1)]).bids, []);
});
test("only the newest version of an offer counts, even if it changed asset", () => {
  assert.equal(run([offer(1n, xlm, bond, 5n, 1, 1), offer(1n, xlm, bond, 900n, 1, 1)]).bids[0]?.amount, 5n);
  assert.deepEqual(run([offer(1n, xlm, cash(4), 5n, 1, 1), offer(1n, xlm, bond, 900n, 1, 1)]).bids, []);
  assert.deepEqual(run([unoffer(1n), offer(1n, xlm, bond, 900n, 1, 1)]).bids, []);
});
test("pools: names, reserves, newest wins, deletions remove", () => {
  const s = run([pool(7, xlm, bond, 10n, 20n), unpool(8), pool(7, xlm, bond, 1n, 1n), pool(8, xlm, bond, 1n, 1n), pool(9, bond, cash(12), 3n, 4n)]);
  assert.deepEqual(s.pools, [
    { id: "07".repeat(32), a: "XLM", b: `BOND-${issuer}`, reserveA: 10n, reserveB: 20n },
    { id: "09".repeat(32), a: `BOND-${issuer}`, b: `DOLLARS-${cat}`, reserveA: 3n, reserveB: 4n },
  ]);
});
