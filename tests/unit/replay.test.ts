// Page "Real case": the sums, the contract's order of payment, and the sources.
// Run: npm run test:unit

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FAILED, FINISHED, UNFINISHED } from "../../lib/cases";
import { YEAR, quote } from "../../lib/quote";
import { DOLLAR, dollars, lowestBid, replay, sameReturnBid, sum, units } from "../../lib/replay";

const { offer, paid } = FINISHED;
const run = (bid: string, split = 5_000, rate = 1_000) => replay(units(bid), split, rate, offer.day, paid);

test("people who waited got 8.47492767", () => {
  assert.equal(sum(paid), 847_492_767n);
  assert.equal(dollars(sum(paid)), "$8.47");
});
test("the same answer as a separate calculation, at two bids", () => {
  // Worked out on its own in Python: total for the seller, then the buyer's part.
  const near = (n: bigint, want: number) => assert.ok(Math.abs(Number(n) / 1e8 - want) < 0.0001, `${n} and ${want}`);
  near(run("6.19").total, 7.2172);
  near(run("6.19").buyer, 7.4477);
  near(run("5").total, 6.6576);
  near(run("5").buyer, 6.8173);
});
test("at the same return for the buyer, the seller still ends with more", () => {
  const bid = sameReturnBid(units("6.19"), 5_000, 1_000, offer.day, paid);
  assert.equal(dollars(bid), "$4.96");
  const r = run("4.96");
  const percent = (got: bigint, put: bigint) => Math.floor((Number(got) / Number(put) - 1) * 100);
  assert.equal(percent(r.buyer, bid), 37);
  assert.equal(percent(sum(paid), units("6.19")), 36, "36.9: buying outright earns no more");
  assert.equal(dollars(r.total), "$6.63");
  // One cent more and the buyer would earn less than by buying outright.
  assert.ok(Number(run("4.97").buyer) / 4.97e8 < Number(sum(paid)) / Number(units("6.19")));
});
test("one payment gives what the contract's own quote gives", () => {
  const one = [{ amount: "8", day: "2018-09-28", source: "" }];
  const r = replay(5n * DOLLAR, 5_000, 1_000, "2017-09-28", one);
  assert.deepEqual({ buyer: r.buyer, seller: r.stub }, quote(5n * DOLLAR, 1_000, 5_000, YEAR, 8n * DOLLAR));
});
test("no money is made or lost: buyer and stub share exactly what the fund paid", () => {
  for (const bid of ["3", "4.01", "5", "6.19", "7"]) for (const split of [3_000, 5_000, 7_000]) {
    const r = run(bid, split);
    assert.equal(r.buyer + r.stub, sum(paid), `${bid} ${split}`);
  }
});
test("the buyer comes first: nothing for the stub until they have their money back", () => {
  const r = run("7");
  assert.equal(r.rows[0]!.seller, 0n);
  assert.ok(r.buyer > 7n * DOLLAR);
  const bad = replay(5n * DOLLAR, 5_000, 1_000, offer.day, [{ amount: "2", day: "2018-01-01", source: "" }]);
  assert.deepEqual([bad.stub, bad.buyer, bad.total], [0n, 2n * DOLLAR, 5n * DOLLAR]);
});
test("the lowest bid ties with selling outright, and one cent less does not", () => {
  for (const split of [3_000, 5_000, 7_000]) {
    const low = lowestBid(units(offer.amount), split, 1_000, offer.day, paid);
    assert.ok(replay(low, split, 1_000, offer.day, paid).total >= units(offer.amount));
    assert.ok(replay(low - DOLLAR / 100n, split, 1_000, offer.day, paid).total < units(offer.amount));
  }
  assert.equal(dollars(lowestBid(units(offer.amount), 5_000, 1_000, offer.day, paid)), "$4.01");
});
test("the unfinished fund: a stub sold at the outside price has had nothing yet", () => {
  assert.ok(sum(UNFINISHED.paid) < units(UNFINISHED.offer.amount));
  assert.equal(replay(units(UNFINISHED.offer.amount), 5_000, 1_000, UNFINISHED.offer.day, UNFINISHED.paid).stub, 0n);
});
test("every amount links to a filing with the regulator", () => {
  const facts = [offer, ...paid, UNFINISHED.offer, ...UNFINISHED.paid, FAILED.offer, FAILED.ended];
  for (const f of facts) assert.match(f.source, /^https:\/\/www\.sec\.gov\/Archives\/edgar\/data\/\S+\.htm$/);
});
test("no amount is typed into the page", () => {
  for (const f of ["page.tsx", "replay-view.tsx"]) {
    assert.doesNotMatch(readFileSync(`app/real-case/${f}`, "utf8"), /\$\d|\d\.\d\d/, f);
  }
});
