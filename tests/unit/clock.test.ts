// When a cash-out is sent. The ledger's clock is a few seconds behind, and a transaction
// takes a few seconds, so neither edge of the window is safe.
// Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { inTime } from "../../app/clock";
import { windowAt } from "../../lib/quarterly";

const rules = { start: 1_000, every: 90, window: 60, limit: 1n, priceBps: 10_000n };

test("only well inside the window, and the wait ends exactly there", () => {
  for (let now = 900; now < 1_400; now++) {
    const { can, wait } = inTime(rules, now);
    const w = windowAt(rules, now);
    if (can) {
      assert.equal(wait, 0);
      assert.ok(w.open && w.changesIn > 20 && w.changesIn <= 52, String(now));
    } else {
      assert.ok(wait > 0 && inTime(rules, now + wait).can, `${now} + ${wait}`);
      assert.ok(!inTime(rules, now + wait - 1).can, `${now} + ${wait} - 1`);
    }
  }
});
