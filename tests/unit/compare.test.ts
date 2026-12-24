// The check of the counting method must fail when it should.
// Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { compare, type Line } from "../../lib/compare";
import type { Held } from "../../lib/ledger-state";

const LEDGER = 100;
const ours = (n: number): Map<string, Held> =>
  new Map(Array.from({ length: n }, (_, i) => [`G${i}`, { amount: 5n, archived: false }]));
const theirs = (n: number, changed = 50): Map<string, Line> =>
  new Map(Array.from({ length: n }, (_, i) => [`G${i}`, { amount: 5n, changed }]));

test("equal counts pass, and contracts are not compared", () => {
  const mine = ours(1000).set("CPOOL", { amount: 9n, archived: false });
  const r = compare(LEDGER, mine, theirs(1000));
  assert.deepEqual([r.ok, r.archive, r.horizon, r.same], [true, 1000, 1000, 1000]);
});
test("one unchanged balance with another amount fails", () => {
  assert.equal(compare(LEDGER, ours(1000), theirs(1000).set("G7", { amount: 6n, changed: 50 })).ok, false);
});
test("one unchanged holder missing from the archive fails", () => {
  assert.equal(compare(LEDGER, ours(999), theirs(1000)).ok, false);
});
test("a holder we count that has long been empty fails", () => {
  assert.equal(compare(LEDGER, ours(1000), theirs(1000).set("G7", { amount: 0n, changed: 50 })).ok, false);
});
test("the count may differ by 0.5% and no more", () => {
  const late = (n: number) => {
    const t = theirs(1000);
    for (let i = 0; i < n; i++) t.set(`GNEW${i}`, { amount: 5n, changed: 101 });
    return compare(LEDGER, ours(1000), t);
  };
  assert.deepEqual([late(5).ok, late(6).ok, late(6).wrong], [true, false, 0]);
});
test("too many balances changed since our ledger fails, because they are unchecked", () => {
  const t = theirs(1000);
  for (let i = 0; i < 51; i++) t.set(`G${i}`, { amount: 5n, changed: 101 });
  assert.equal(compare(LEDGER, ours(1000), t).ok, false);
});
