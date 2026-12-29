// Our own sales on the Market page: which one is missing. Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { OURS, missing } from "../../lib/house";
import type { LiveSale } from "../../lib/live";

const DAY = 86_400;
const sale = (more: Partial<LiveSale>): LiveSale => ({
  id: 1, stage: "open", seller: "us", bid: 0n, closes: 8 * DAY, cash: "c", lowest: 1n, sellerBps: OURS[0].sellerBps, ...more,
});

test("only what is missing is opened again", () => {
  const both = OURS.map((o, i) => sale({ id: i, sellerBps: o.sellerBps }));
  assert.deepEqual(missing(both, "us", DAY), []);
  assert.deepEqual(missing([both[0]!], "us", DAY), [OURS[1]]);
  assert.deepEqual(missing([], "us", DAY), [...OURS]);
});
test("a sale of somebody else, a sold one, or one about to close does not count", () => {
  for (const s of [sale({ seller: "them" }), sale({ stage: "sold" }), sale({ closes: 2 * DAY })]) {
    assert.deepEqual(missing([s], "us", DAY), [...OURS]);
  }
});
test("the two can be told apart", () => assert.equal(new Set(OURS.map((o) => o.sellerBps)).size, OURS.length));
