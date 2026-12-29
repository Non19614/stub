// Sales between two visitors: what a seller may choose, and which bids the contract takes.
// Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { UNIT } from "../../lib/demo";
import { bidTooSoon } from "../../lib/stellar";
import { CHOICES, FIRST, left, nextBid, nextCents, ownTerms, typed, whyNot } from "../../lib/market";

const DAY = 86_400;
/** `next_bid` in contracts/sale/src/lib.rs, written out again. */
const contract = (best: bigint): bigint => best + (best * 100n + 9_999n) / 10_000n;

test("the next bid is the contract's own rule, for every size", () => {
  for (const best of [1n, 99n, 100n, 101n, 7_654_321n, 80n * UNIT, 80n * UNIT + 1n, 10n ** 17n + 3n]) {
    assert.equal(nextBid(1n, best), contract(best), String(best));
  }
  assert.equal(nextBid(70n * UNIT, 0n), 70n * UNIT, "the first bid is the seller's lowest");
});

test("the amount shown to a bidder is whole cents and is never refused", () => {
  for (let best = 70n * UNIT; best < 71n * UNIT; best += 123_457n) {
    const cents = nextCents(70n * UNIT, best);
    assert.equal(cents % (UNIT / 100n), 0n);
    assert.ok(cents >= contract(best));
    assert.ok(cents - contract(best) < UNIT / 100n, "and no more than a cent too much");
  }
});

test("typed amounts are read exactly, or not at all", () => {
  assert.equal(typed("82.5"), 825_000_000n);
  assert.equal(typed(" 82,05 "), 820_500_000n);
  assert.equal(typed("0.01"), 100_000n);
  for (const bad of ["", "-1", "1e3", "82.505", "1 000", "abc", "0x10", "1.", "12345678901"]) assert.equal(typed(bad), null, bad);
});

test("a bid that the contract or the wallet would refuse is stopped with a reason", () => {
  const [low, best, purse] = [70n * UNIT, 80n * UNIT, 100n * UNIT];
  assert.equal(whyNot(nextCents(low, best), low, best, purse), "");
  assert.match(whyNot(nextCents(low, best) - 1n, low, best, purse), /lowest bid now is 80\.80/);
  assert.match(whyNot(100n * UNIT + 1n, low, best, purse), /has 100\.00/);
  assert.match(whyNot(null, low, best, purse), /amount/);
});

test("a seller's own terms always fit the contract's limits", () => {
  for (const hours of CHOICES.hours) {
    for (const lowest of [CHOICES.lowest.from, CHOICES.lowest.to]) {
      const t = ownTerms({ lowest, share: CHOICES.share.to, interest: CHOICES.interest.to, hours, quarterly: false }, 1_000);
      assert.ok(t.lowest > 0n && t.sellerBps <= 10_000 && t.rateBps <= 10_000);
      assert.ok(t.bidsClose > 1_000 && t.bidsClose - 1_000 <= 30 * DAY, "30 days at most");
      assert.ok(t.sellerCutoff >= t.bidsClose && t.sellerCutoff <= t.bidsClose + 365 * DAY);
    }
  }
});

test("terms that are not on offer are refused", () => {
  const bad = [{ lowest: 0 }, { lowest: 70.5 }, { share: 100 }, { share: Number.NaN }, { interest: 26 }, { hours: 2 }, { hours: 10_000 }];
  for (const b of bad) assert.throws(() => ownTerms({ ...FIRST, ...b }, 0), /not on offer/, JSON.stringify(b));
});

test("the time left is in words", () => {
  assert.deepEqual([30, 60, 3_599, 7_200, DAY, 2 * DAY, 7 * DAY].map(left), ["1 minute", "1 minute", "59 minutes", "2 hours", "24 hours", "2 days", "7 days"]);
});

test("only a bid that came too soon after a new wallet is tried again", () => {
  assert.equal(bidTooSoon(new Error("HostError: Error(Contract, #13)")), true, "no trustline yet, as testnet says it");
  assert.equal(bidTooSoon(new Error("HostError: Error(Contract, #3)")), false, "too low");
  assert.equal(bidTooSoon(new Error("HostError: Error(Contract, #4)")), false, "closed");
  assert.equal(bidTooSoon("Error(Contract, #13)"), false);
});
