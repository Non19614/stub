// The quarterly test fund: its clock, and who each quarter pays. The contract's own tests
// are in contracts/sale/src/test_quarterly.rs and use the same numbers.
// Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { UNIT } from "../../lib/demo";
import { payments, windowAt, type Rules } from "../../lib/quarterly";

const rules: Rules = { start: 1_000, every: 90, window: 60, limit: 40n * UNIT, priceBps: 10_000n };
const whole = (p: { shares: bigint; buyer: bigint; stub: bigint }[]) =>
  p.map((x) => [x.shares, x.buyer, x.stub].map((n) => Number(n) / Number(UNIT)));

test("the window opens and shuts to the second, like the contract's", () => {
  assert.deepEqual(windowAt(rules, 990), { open: false, changesIn: 10 });
  assert.deepEqual(windowAt(rules, 1_000), { open: true, changesIn: 60 });
  assert.deepEqual(windowAt(rules, 1_059), { open: true, changesIn: 1 });
  assert.deepEqual(windowAt(rules, 1_060), { open: false, changesIn: 30 });
  assert.deepEqual(windowAt(rules, 1_089), { open: false, changesIn: 1 });
  assert.deepEqual(windowAt(rules, 1_090), { open: true, changesIn: 60 });
});

test("the buyer is repaid first, over as many quarters as it takes", () => {
  const all = payments(rules, 100n * UNIT, 80n * UNIT, 5_000);
  assert.deepEqual(whole(all), [[40, 40, 0], [40, 40, 0], [20, 10, 10]]);
});

test("a quarter that is already half used takes only the rest", () => {
  const all = payments(rules, 100n * UNIT, 80n * UNIT, 5_000, 10n * UNIT);
  assert.deepEqual(whole(all), [[10, 10, 0], [40, 40, 0], [40, 35, 5], [10, 5, 5]]);
});

test("nothing is lost or invented, whatever is owed", () => {
  for (const owed of [0n, 1n, 39n * UNIT, 80n * UNIT + 3n, 200n * UNIT]) {
    const all = payments({ ...rules, priceBps: 7_300n }, 100n * UNIT, owed, 3_000);
    assert.equal(all.reduce((n, p) => n + p.buyer + p.stub, 0n), 73n * UNIT);
    assert.equal(all.reduce((n, p) => n + p.shares, 0n), 100n * UNIT);
  }
});

test("a finished sale has nothing to come", () => {
  assert.deepEqual(payments(rules, 0n, 0n, 5_000), []);
});
