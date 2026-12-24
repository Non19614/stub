// Page "Who is stuck": every number must have a source, and its words must fit the data.
// Run: npm run test:unit

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { COMMAND, LOCKED, OPEN, RESULT, SCHEDULE, addresses, buyers, explorer, priceDay, value, waiting } from "../../lib/stuck-view";

const shown = [...LOCKED, ...OPEN, ...SCHEDULE];
const link = (s: string) => assert.match(s, /^https:\/\/\S+$/);

test("every token shown links to its address, its terms and, if it has a value, its price", () => {
  assert.ok(shown.length > 20);
  for (const t of shown) {
    link(t.confirmedBy);
    link(t.redemption.source);
    link(explorer(t));
    if (t.value) link(t.price!.source);
    else assert.equal(value(t), "Not published", t.code);
    assert.ok(t.holders, `${t.code} has no count`);
  }
});
test("every buyer amount adds up from the saved bids and pools", () => {
  for (const t of shown) {
    const e = t.market.evidence;
    const sum = [...e.bids, ...e.pools].reduce((a, x) => a + Number(x.dollars), 0);
    const slack = 0.01 * (e.bids.length + e.pools.length + 2);
    assert.ok(Math.abs(sum - waiting(t)) <= slack, `${t.code}: ${sum} and ${waiting(t)}`);
  }
});
test("the title is true: locked until 2029, with almost no buyers", () => {
  assert.ok(LOCKED.length > 0);
  for (const t of LOCKED) {
    assert.equal(t.redemption.date!.slice(0, 4), "2029", t.code);
    assert.notEqual(t.market.result, "yes", t.code);
    assert.ok(waiting(t) < 1000, t.code);
  }
});
test("the group 'no market, but not stuck' has no market and takes orders every business day", () => {
  for (const t of SCHEDULE) {
    assert.equal(t.market.result, "none", t.code);
    assert.match(t.redemption.text, /every business day/, t.code);
  }
});
test("the double count passed, and no holder count was lost", () => {
  assert.ok(RESULT.check.length >= 3 && RESULT.check.every((c) => c.ok && c.wrong === 0));
  for (const t of shown) assert.ok(addresses(t) > 0, t.code);
  assert.ok(COMMAND.endsWith(String(RESULT.ledger.number)));
});
test("a price for a day still to come says when it was put out", () => {
  const early = shown.filter((t) => t.price && t.price.at.slice(0, 10) > RESULT.ledger.closedAt.slice(0, 10));
  for (const t of early) assert.match(priceDay(t), /put out/, t.code);
});
test("no measured number is typed into the page", () => {
  const page = readFileSync("app/stuck/page.tsx", "utf8");
  for (const t of LOCKED) for (const n of [String(addresses(t)), buyers(t)]) {
    if (/\d/.test(n)) assert.ok(!page.includes(n), `${n} is typed into the page`);
  }
});
