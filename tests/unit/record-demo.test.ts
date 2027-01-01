// The record of the demo's scheduled runs: nothing missing may look like a pass.

import assert from "node:assert/strict";
import { test } from "node:test";
import { badge, good, page, read, type DemoRun } from "../../scripts/record-demo";

const run = (more: Partial<DemoRun> = {}): DemoRun => ({ at: "2027-01-01T08:00:00.000Z", ok: true, seconds: 31, checks: Array.from({ length: 9 }, (_, i) => ({ what: `check ${i}`, hash: i === 1 ? "a".repeat(64) : "" })), error: "", ...more });

test("the badge says the time, and is red when the last run failed", () => {
  assert.deepEqual(badge([run()]), { schemaVersion: 1, label: "demo on testnet", message: "9 checks passed, 2027-01-01 08:00 UTC", color: "brightgreen" });
  assert.match(JSON.stringify(badge([run(), run({ ok: false })])), /FAILED.*red/);
});
test("a run with a check missing is a failure, whatever it says", () => {
  assert.equal(good(run({ checks: run().checks.slice(1) })), false);
});
test("a job that stopped early is written down as failed", () => {
  const r = read("no-such-file.json", "2027-01-01T09:00:00.000Z");
  assert.equal(good(r), false);
  assert.match(page([run(), r]), /\*\*2 runs, 1 passed, 1 failed\.\*\*/);
  assert.match(page([run({ ok: false, error: "x | <b>" })]), /x \\\| \\<b\\>/);
});
