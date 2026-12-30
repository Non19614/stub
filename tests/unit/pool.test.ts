// The pools that the pages offer, and which one a link asks for.

import assert from "node:assert/strict";
import { test } from "node:test";
import { LOWER, OFFERS, STUCK, askedFor, cashNow, offerOf, paysOf } from "../../lib/pool";

test("no two pools pay the same, so a price names one pool", () => {
  assert.equal(new Set(OFFERS.map(paysOf)).size, OFFERS.length);
  for (const o of OFFERS) {
    assert.equal(askedFor(`?pays=${paysOf(o)}`), o);
    assert.equal(offerOf(o.pool), o);
  }
  for (const s of ["", "?pays=", "?pays=65", "?pays=70%20", "?other=60"]) assert.equal(askedFor(s), undefined);
});

test("the 60% pool buys from the same fund as the 70% pool, for a seventh less", () => {
  assert.equal(LOWER.fund, STUCK.fund);
  assert.notEqual(LOWER.pool, STUCK.pool);
  assert.equal(cashNow(LOWER) * 7n, cashNow(STUCK) * 6n);
});
