import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BUILT } from "../../lib/built";
import { OWN_CHOICES, OWN_START, endingFor, goodName, nameOf } from "../../lib/own";
import { ONE_PRESS, STUCK, TERMS, ending } from "../../lib/pool";

test("the hashes for the browser are the ones that CI builds", () => {
  const known = Object.fromEntries(readFileSync("contracts/linux.sha256", "utf8").trim().split("\n").map((l) => l.split(/\s+/).reverse())) as Record<string, string>;
  assert.deepEqual(Object.fromEntries(Object.entries(BUILT).map(([k, v]) => [`${k}.wasm`, v])), known);
});

test("a name is three to eight capital letters, and four characters follow it", () => {
  for (const s of ["ABC", "LAGOS", "ABCDEFGH"]) assert.ok(goodName(s), s);
  for (const s of ["", "AB", "ABCDEFGHI", "abc", "A1C", "A C", "<B>", "ÉTÉ"]) assert.ok(!goodName(s), s);
  assert.equal(nameOf("LAGOSX2Y7"), "LAGOS");
});

test("the endings agree with our own pool's, and nothing appears or is lost", () => {
  for (const p of [100, 80, 60]) {
    const [a, b] = [endingFor(ONE_PRESS, { pay: STUCK.payBps / 100, share: TERMS.sellerBps / 100 }, p), ending(STUCK, p)];
    assert.deepEqual([a.stub, a.lenders, a.waited], [b.stub, b.lenders, b.waited]);
  }
  for (let pay = OWN_CHOICES.pay.from; pay <= OWN_CHOICES.pay.to; pay += OWN_CHOICES.pay.step) {
    for (let share = 0; share <= OWN_CHOICES.share.to; share += OWN_CHOICES.share.step) {
      for (const p of [0, 40, 60, 80, 100]) {
        const e = endingFor(ONE_PRESS, { pay, share }, p);
        assert.equal(e.cash + e.stub + e.lenders, e.waited);
        assert.ok(e.stub >= 0n);
      }
    }
  }
});

test("a new pool can pay for one press at the highest price a visitor may choose", () => {
  const most = (OWN_START * BigInt(TERMS.saleBps)) / 10_000n;
  assert.ok((ONE_PRESS * BigInt(OWN_CHOICES.value.to * OWN_CHOICES.pay.to)) / 10_000n <= most);
});
